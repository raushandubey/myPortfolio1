"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import type { VoiceTrackKey, WorldId } from "@/data/portfolioData";
import { buildExpandedBengaluruCity } from "@/engine/cityGenerator";
import { animateHeroRig, createSpiderHeroRig, createVillainRig, type ArticulatedVillainRig } from "@/engine/characterRigs";
import { stepHeroPhysics, type SwingState } from "@/engine/swingPhysics";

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
  isParrying?: boolean;
}

export interface CityTelemetry {
  speedKmh: number;
  altitudeM: number;
  yawDeg: number;
  swinging: boolean;
  parryWindowActive: boolean;
  focusPct: number;
  heroHpPct: number;
  waypoints: ProjectedWaypoint[];
}

export interface MissionProgressEvent {
  missionIndex: number;
  clearedInStage: number;
  stageTotal: number;
  stageCompleted: boolean;
  bossHpPct: number;
  comboCount: number;
  focusPct: number;
  heroHpPct: number;
  isParryCounter?: boolean;
  isFinisher?: boolean;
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
  triggerParryNonce?: number;
  triggerFinisherNonce?: number;
  swingHoldActive?: boolean;
  onClearFlyRequest?: () => void;
  onTelemetry?: (data: CityTelemetry) => void;
  onMissionEvent?: (ev: MissionProgressEvent) => void;
}

interface TargetEntity {
  stage: number;
  id: number;
  label: string;
  active: boolean;
  isVillain: boolean;
  hitCount: number;
  maxHits: number;
  radius: number;
  basePos: THREE.Vector3;
  mesh: THREE.Object3D;
  rig?: ArticulatedVillainRig;
  parryTimer: number;
  parryWindow: number;
  stunTimer: number;
}

const CITY_LANDMARKS: {
  id: string;
  sectionId: string;
  title: string;
  subtitle: string;
  trackKey: VoiceTrackKey;
  xp: string;
  pos: [number, number, number];
  color: ProjectedWaypoint["color"];
}[] = [
  {
    id: "wp-spawn",
    sectionId: "spawn",
    title: "HSR LAUNCHPAD",
    subtitle: "Act 0 · Hero Tower",
    trackKey: "01-spawn-intro",
    xp: "SPAWN",
    pos: [-26, 26, 22],
    color: "cyan",
  },
  {
    id: "wp-w1",
    sectionId: "world-1",
    title: "2024 TRAINING DOCKS",
    subtitle: "IBM Cloud & Early Labs",
    trackKey: "02-world1-2024",
    xp: "+800 XP",
    pos: [28, 30, -35],
    color: "cyan",
  },
  {
    id: "wp-w2",
    sectionId: "world-2",
    title: "TRAPIGO GUILD BRIDGE",
    subtitle: "-30% Latency · Live Ops",
    trackKey: "03-world2-internships",
    xp: "+1150 XP",
    pos: [-28, 32, -88],
    color: "indigo",
  },
  {
    id: "wp-znow",
    sectionId: "znow",
    title: "ZNOW KORAMANGALA",
    subtitle: "Boss Titan Arena · <10m",
    trackKey: "05-world3-znow",
    xp: "BOSS",
    pos: [28, 42, -182],
    color: "amber",
  },
  {
    id: "wp-lk",
    sectionId: "localkart",
    title: "LOCALKART MESH",
    subtitle: "15M+ Kiranas · 0% Comm",
    trackKey: "06-world3-localkart-gate",
    xp: "15M TAM",
    pos: [-28, 40, -242],
    color: "emerald",
  },
];

function createWaterNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const dx = Math.cos(u * 4 + Math.sin(v * 3)) * 0.45 + Math.cos(v * 6 - u * 2) * 0.25;
      const dy = Math.sin(v * 4 + Math.cos(u * 3)) * 0.45 + Math.sin(u * 5 + v * 3) * 0.25;
      img.data[idx] = Math.round((dx * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((dy * 0.5 + 0.5) * 255);
      img.data[idx + 2] = 240;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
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
  triggerParryNonce = 0,
  triggerFinisherNonce = 0,
  swingHoldActive = false,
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
    swingHoldActive,
    rightMouseSwing: false,
    comboCount: 0,
    focusPct: 25,
    heroHpPct: 100,
    slowMoTimer: 0,
    shakeTimer: 0,
    poseStrikeTimer: 0,
    targetFly: null as THREE.Vector3 | null,
    onTelemetry,
    onClearFlyRequest,
    onMissionEvent,
    attackQueued: 0,
    parryQueued: 0,
    finisherQueued: 0,
    swingState: {
      pos: new THREE.Vector3(0, 18, 42),
      vel: new THREE.Vector3(0, 0, 0),
      yaw: 0,
      pitch: 0,
      roll: 0,
      attached: false,
      anchor: new THREE.Vector3(24, 52, 10),
      ropeLen: 36,
      glideDeployed: false,
      strikeDashTimer: 0,
      strikeTarget: new THREE.Vector3(),
    } as SwingState,
  });

  useEffect(() => {
    const s = stateRef.current;
    const enteringCampaign = campaignActive && (!s.campaignActive || campaignNonce !== s.prevCampaignNonce);
    const enteringFreeRoam = freeRoam && !s.freeRoam && !campaignActive;

    s.theme = theme;
    s.activeWorld = activeWorld;
    s.freeRoam = freeRoam;
    s.campaignActive = campaignActive;
    s.prevCampaignNonce = campaignNonce;
    s.activeMissionIdx = activeMissionIdx;
    s.swingHoldActive = swingHoldActive;
    s.onTelemetry = onTelemetry;
    s.onClearFlyRequest = onClearFlyRequest;
    s.onMissionEvent = onMissionEvent;

    if (enteringCampaign) {
      const startZ = [38, -42, -96, -150, -206][activeMissionIdx] ?? 38;
      s.pendingResetStage = activeMissionIdx;
      s.swingState.pos.set(0, activeMissionIdx === 1 || activeMissionIdx === 3 ? 11 : 22, startZ);
      s.swingState.vel.set(0, 2, -16);
      s.swingState.yaw = 0;
      s.swingState.pitch = -0.04;
      s.swingState.roll = 0;
      s.swingState.attached = false;
      s.swingState.strikeDashTimer = 0;
      s.comboCount = 0;
      s.focusPct = 25;
      s.heroHpPct = 100;
      s.targetFly = null;
      s.attackQueued = 0;
      s.parryQueued = 0;
      s.finisherQueued = 0;
    } else if (enteringFreeRoam) {
      s.swingState.vel.set(0, 0, -14);
      s.swingState.attached = false;
    }

    if (flyRequestId) {
      const lm = CITY_LANDMARKS.find((l) => l.sectionId === flyRequestId);
      if (lm) {
        s.targetFly = new THREE.Vector3(lm.pos[0] * 0.3, Math.max(lm.pos[1] - 4, 15), lm.pos[2] + 24);
      }
    }
  }, [
    theme,
    activeWorld,
    freeRoam,
    campaignActive,
    campaignNonce,
    activeMissionIdx,
    flyRequestId,
    swingHoldActive,
    onTelemetry,
    onClearFlyRequest,
    onMissionEvent,
  ]);

  useEffect(() => {
    if (triggerAttackNonce > 0) stateRef.current.attackQueued += 1;
  }, [triggerAttackNonce]);

  useEffect(() => {
    if (triggerParryNonce > 0) stateRef.current.parryQueued += 1;
  }, [triggerParryNonce]);

  useEffect(() => {
    if (triggerFinisherNonce > 0) stateRef.current.finisherQueued += 1;
  }, [triggerFinisherNonce]);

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.72;
    renderer.domElement.className = "h-full w-full block";
    renderer.domElement.setAttribute("data-webgl-canvas", "true");
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x0a1022, 0.0034);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(window.innerHeight, 1), 0.5, 1400);

    // 1. Cyber-Dusk Atmospheric Sky + Bayfront Reflective Canal Water
    const sky = new Sky();
    sky.scale.setScalar(5000);
    scene.add(sky);

    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value = 8.5;
    skyUniforms["rayleigh"].value = 3.0;
    skyUniforms["mieCoefficient"].value = 0.005;
    skyUniforms["mieDirectionalG"].value = 0.85;
    if (skyUniforms["cloudCoverage"]) skyUniforms["cloudCoverage"].value = 0.42;
    if (skyUniforms["cloudDensity"]) skyUniforms["cloudDensity"].value = 0.48;
    if (skyUniforms["cloudElevation"]) skyUniforms["cloudElevation"].value = 0.6;

    const waterNormals = createWaterNormalTexture();
    const waterGeo = new THREE.PlaneGeometry(60, 700);
    const water = new Water(waterGeo, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals,
      sunDirection: new THREE.Vector3(),
      sunColor: 0xfdba74,
      waterColor: 0x051326,
      distortionScale: 1.9,
      fog: true,
    });
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0, -110);
    scene.add(water);

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.05);
    const sunLight = new THREE.DirectionalLight(0xfef3c7, 2.2);
    const cityRimLight = new THREE.DirectionalLight(0x38bdf8, 1.3);
    cityRimLight.position.set(-40, 60, -120);
    scene.add(hemiLight, sunLight, cityRimLight);

    const pmrem = new THREE.PMREMGenerator(renderer);
    let envRT: THREE.WebGLRenderTarget | null = null;
    const sunVec = new THREE.Vector3();
    let lastAppliedTheme: "light" | "dark" | null = null;

    const applyLightingPreset = (currentTheme: "light" | "dark") => {
      const elev = currentTheme === "light" ? 8.5 : 1.2;
      const phi = THREE.MathUtils.degToRad(90 - elev);
      const theta = THREE.MathUtils.degToRad(188);
      sunVec.setFromSphericalCoords(1, phi, theta);
      skyUniforms["sunPosition"].value.copy(sunVec);
      sunLight.position.copy(sunVec).multiplyScalar(150);
      water.material.uniforms["sunDirection"].value.copy(sunVec).normalize();

      if (currentTheme === "light") {
        renderer.toneMappingExposure = 0.88;
        skyUniforms["rayleigh"].value = 1.9;
        skyUniforms["turbidity"].value = 4.6;
        fog.color.setHex(0x9fb8d6);
        fog.density = 0.0028;
        water.material.uniforms["waterColor"].value.setHex(0x0c4a6e);
        water.material.uniforms["sunColor"].value.setHex(0xffffff);
        hemiLight.intensity = 1.5;
        sunLight.intensity = 2.6;
      } else {
        renderer.toneMappingExposure = 0.68;
        skyUniforms["rayleigh"].value = 3.6;
        skyUniforms["turbidity"].value = 10.5;
        fog.color.setHex(0x090f22);
        fog.density = 0.0034;
        water.material.uniforms["waterColor"].value.setHex(0x051324);
        water.material.uniforms["sunColor"].value.setHex(0xf97316);
        hemiLight.intensity = 0.95;
        sunLight.intensity = 1.9;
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

    // 2. Expanded Open-World Bengaluru Metropolis
    const cityAssets = buildExpandedBengaluruCity(scene);

    // Overhead Liquid-Glass Halo Beacon in Koramangala Plaza
    const haloGeo = new THREE.TorusGeometry(8.5, 0.6, 20, 80);
    const haloMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.88,
      transparent: true,
      roughness: 0.05,
      ior: 1.46,
      thickness: 2.0,
      iridescence: 1.0,
      clearcoat: 1.0,
      envMapIntensity: 1.8,
    });
    const cityHalo = new THREE.Mesh(haloGeo, haloMat);
    cityHalo.position.set(0, 44, -186);
    scene.add(cityHalo);

    // 3. Articulated 3rd-Person Cyber-Spider Hero Rig + Wingtip Slipstream Contrails
    const heroRig = createSpiderHeroRig();
    heroRig.root.visible = false;
    scene.add(heroRig.root);

    const trailSegs = 20;
    const leftTrailArr = new Float32Array(trailSegs * 3);
    const rightTrailArr = new Float32Array(trailSegs * 3);
    const leftTrailGeo = new THREE.BufferGeometry();
    const rightTrailGeo = new THREE.BufferGeometry();
    leftTrailGeo.setAttribute("position", new THREE.BufferAttribute(leftTrailArr, 3));
    rightTrailGeo.setAttribute("position", new THREE.BufferAttribute(rightTrailArr, 3));
    const trailMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
    const leftTrailLine = new THREE.Line(leftTrailGeo, trailMat);
    const rightTrailLine = new THREE.Line(rightTrailGeo, trailMat);
    leftTrailLine.frustumCulled = false;
    rightTrailLine.frustumCulled = false;
    leftTrailLine.visible = false;
    rightTrailLine.visible = false;
    scene.add(leftTrailLine, rightTrailLine);

    // 4. Pooled Silk Web-Swing Line & Combat Strike Tether + Shockwave + Particle Pool
    const silkPositions = new Float32Array(6);
    const silkGeo = new THREE.BufferGeometry();
    silkGeo.setAttribute("position", new THREE.BufferAttribute(silkPositions, 3));
    const silkMat = new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.95 });
    const silkLine = new THREE.Line(silkGeo, silkMat);
    silkLine.frustumCulled = false;
    silkLine.visible = false;
    scene.add(silkLine);

    const beamPositions = new Float32Array(6);
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute("position", new THREE.BufferAttribute(beamPositions, 3));
    const beamMat = new THREE.LineBasicMaterial({ color: 0x00d8ff, transparent: true, opacity: 0 });
    const beamLine = new THREE.Line(beamGeo, beamMat);
    beamLine.frustumCulled = false;
    scene.add(beamLine);
    let beamTimer = 0;

    // Expanding Ground/Air Shockwave Ring (Zero-GC)
    const shockGeo = new THREE.TorusGeometry(1.5, 0.22, 10, 40);
    shockGeo.rotateX(Math.PI / 2);
    const shockMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0 });
    const shockMesh = new THREE.Mesh(shockGeo, shockMat);
    scene.add(shockMesh);
    let shockTimer = 0;

    const particleCount = 200;
    const pPos = new Float32Array(particleCount * 3);
    const pVel = new Float32Array(particleCount * 3);
    const pLife = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) pPos[i * 3 + 1] = -999;
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xfbbf24, size: 1.5, transparent: true, opacity: 0.95 });
    const particlePoints = new THREE.Points(pGeo, pMat);
    particlePoints.frustumCulled = false;
    scene.add(particlePoints);

    const spawnBurst = (origin: THREE.Vector3, colorHex: number, power = 1) => {
      pMat.color.setHex(colorHex);
      for (let i = 0; i < particleCount; i++) {
        pPos[i * 3] = origin.x;
        pPos[i * 3 + 1] = origin.y + 1.5;
        pPos[i * 3 + 2] = origin.z;
        const theta = Math.random() * Math.PI * 2;
        const speed = (10 + Math.random() * 24) * power;
        pVel[i * 3] = Math.cos(theta) * speed;
        pVel[i * 3 + 1] = (Math.random() - 0.1) * speed;
        pVel[i * 3 + 2] = Math.sin(theta) * speed;
        pLife[i] = 0.5 + Math.random() * 0.4;
      }
      pGeo.attributes.position.needsUpdate = true;
    };

    const triggerShockwave = (pos: THREE.Vector3, colorHex: number) => {
      shockMesh.position.copy(pos);
      shockMat.color.setHex(colorHex);
      shockMat.opacity = 1;
      shockMesh.scale.setScalar(0.5);
      shockTimer = 0.36;
    };

    // 5. Build 5 AAA Open-World Stages (Swing Rings + Articulated Villain Squads + 2 Bosses + Finale Beacon)
    const targetEntities: TargetEntity[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    // Stage 0: 3 High-Altitude Aerial Web-Swing Slipstream Rings
    const ringGeo = new THREE.TorusGeometry(4.6, 0.36, 14, 44);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00d8ff });
    [
      [0, 22, 10],
      [-7, 25, -24],
      [7, 24, -60],
    ].forEach((c, idx) => {
      const m = new THREE.Mesh(ringGeo, ringMat.clone());
      m.position.set(c[0], c[1], c[2]);
      scene.add(m);
      clickableMeshes.push(m);
      targetEntities.push({
        stage: 0,
        id: idx,
        label: `SWING RING 0${idx + 1}`,
        active: true,
        isVillain: false,
        hitCount: 0,
        maxHits: 1,
        radius: 8.5,
        basePos: new THREE.Vector3(c[0], c[1], c[2]),
        mesh: m,
        parryTimer: 99,
        parryWindow: 0,
        stunTimer: 0,
      });
    });

    // Stage 1: 4 Articulated Villains guarding Suspension Bridge & Trapigo Plaza (3 Enforcers + 1 Shield Brute)
    [
      { coords: [-8, 7.2, -52], type: "brute" as const, label: "BRIDGE SHIELD BRUTE" },
      { coords: [6, 7.2, -52], type: "enforcer" as const, label: "SYNTH ENFORCER 02" },
      { coords: [-6, 3.2, -78], type: "enforcer" as const, label: "TRAPIGO RAIDER 03" },
      { coords: [8, 3.2, -92], type: "enforcer" as const, label: "LATENCY TROOPER 04" },
    ].forEach((cfg, idx) => {
      const rig = createVillainRig(cfg.type);
      rig.root.position.set(cfg.coords[0], cfg.coords[1], cfg.coords[2]);
      scene.add(rig.root);
      rig.root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.targetIdx = targetEntities.length;
          clickableMeshes.push(child);
        }
      });
      targetEntities.push({
        stage: 1,
        id: idx,
        label: cfg.label,
        active: true,
        isVillain: true,
        hitCount: 0,
        maxHits: 1,
        radius: 6.5,
        basePos: new THREE.Vector3(cfg.coords[0], cfg.coords[1], cfg.coords[2]),
        mesh: rig.root,
        rig,
        parryTimer: 1.8 + idx * 0.9,
        parryWindow: 0,
        stunTimer: 0,
      });
    });

    // Stage 2: Mini-Boss — THE N+1 LATENCY PHANTOM (Winged Hovering Mech Boss, 4 Hits)
    const phantomRig = createVillainRig("phantom");
    phantomRig.root.position.set(0, 14, -134);
    scene.add(phantomRig.root);
    const phantomIdx = targetEntities.length;
    phantomRig.root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.targetIdx = phantomIdx;
        clickableMeshes.push(child);
      }
    });
    targetEntities.push({
      stage: 2,
      id: 0,
      label: "N+1 LATENCY PHANTOM",
      active: true,
      isVillain: true,
      hitCount: 0,
      maxHits: 4,
      radius: 9.0,
      basePos: new THREE.Vector3(0, 14, -134),
      mesh: phantomRig.root,
      rig: phantomRig,
      parryTimer: 2.2,
      parryWindow: 0,
      stunTimer: 0,
    });

    // Stage 3: Final Boss — COLD-LAG MONOPOLY TITAN (Towering Koramangala Colossus, 6 Hits)
    const titanRig = createVillainRig("titan");
    titanRig.root.position.set(0, 7.2, -175); // Commanding center Bayfront Bridge & Plaza
    scene.add(titanRig.root);
    const titanIdx = targetEntities.length;
    titanRig.root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.targetIdx = titanIdx;
        clickableMeshes.push(child);
      }
    });
    targetEntities.push({
      stage: 3,
      id: 0,
      label: "COLD-LAG MONOPOLY TITAN",
      active: true,
      isVillain: true,
      hitCount: 0,
      maxHits: 6,
      radius: 12.0,
      basePos: new THREE.Vector3(0, 7.2, -175),
      mesh: titanRig.root,
      rig: titanRig,
      parryTimer: 2.4,
      parryWindow: 0,
      stunTimer: 0,
    });

    // Stage 4: Emerald LocalKart Kirana Satellite Beacon
    const finaleBeacon = new THREE.Mesh(
      new THREE.TorusGeometry(6.2, 0.45, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    finaleBeacon.position.set(0, 32, -242);
    finaleBeacon.userData.targetIdx = targetEntities.length;
    scene.add(finaleBeacon);
    clickableMeshes.push(finaleBeacon);
    targetEntities.push({
      stage: 4,
      id: 0,
      label: "EMERALD KIRANA SATELLITE",
      active: true,
      isVillain: false,
      hitCount: 0,
      maxHits: 1,
      radius: 10.0,
      basePos: new THREE.Vector3(0, 32, -242),
      mesh: finaleBeacon,
      parryTimer: 99,
      parryWindow: 0,
      stunTimer: 0,
    });

    // Story Mode Camera Rail spanning expanded metropolis
    const camCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 24, 58),
      new THREE.Vector3(10, 20, -10),
      new THREE.Vector3(-12, 22, -68),
      new THREE.Vector3(11, 25, -130),
      new THREE.Vector3(-8, 28, -185),
      new THREE.Vector3(0, 34, -238),
    ]);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const _v1 = new THREE.Vector3();
    const _v2 = new THREE.Vector3();
    const _camDesired = new THREE.Vector3();
    const _lookTarget = new THREE.Vector3();
    const _wristWorld = new THREE.Vector3();

    const applyDamage = (
      t: TargetEntity,
      damage: number,
      zipStrike: boolean,
      isParryCounter = false,
      isFinisher = false
    ) => {
      if (!t.active) return;
      const s = stateRef.current;

      if (zipStrike) {
        // Shoot visible Web-Zip beam & propel Hero toward villain in flying strike pose!
        beamPositions[0] = s.swingState.pos.x;
        beamPositions[1] = s.swingState.pos.y + 1.5;
        beamPositions[2] = s.swingState.pos.z;
        beamPositions[3] = t.mesh.position.x;
        beamPositions[4] = t.mesh.position.y + 2.2;
        beamPositions[5] = t.mesh.position.z;
        beamGeo.attributes.position.needsUpdate = true;
        beamMat.color.setHex(isFinisher ? 0xf59e0b : isParryCounter ? 0x10b981 : 0x38bdf8);
        beamMat.opacity = 1;
        beamTimer = 0.24;

        // Home hero into combat proximity cleanly
        s.swingState.attached = false;
        s.swingState.strikeDashTimer = 0.22;
        s.swingState.strikeTarget.set(
          t.mesh.position.x,
          Math.max(t.mesh.position.y + 1.2, 4),
          t.mesh.position.z + (t.stage === 3 ? 9.5 : 5.5)
        );
        const dx = t.mesh.position.x - s.swingState.pos.x;
        const dz = t.mesh.position.z - s.swingState.pos.z;
        if (Math.hypot(dx, dz) > 1) {
          s.swingState.yaw = Math.atan2(-dx, -dz);
        }
        s.poseStrikeTimer = 0.35;
      }

      t.hitCount = Math.min(t.maxHits, t.hitCount + damage);
      s.comboCount += isFinisher ? 3 : isParryCounter ? 2 : 1;
      s.focusPct = isFinisher ? 0 : Math.min(100, s.focusPct + (isParryCounter ? 40 : 25));
      if (isParryCounter) {
        s.heroHpPct = Math.min(100, s.heroHpPct + 15);
        t.stunTimer = 2.6;
        t.parryWindow = 0;
        s.slowMoTimer = 0.45;
      } else if (isFinisher) {
        s.slowMoTimer = 0.32;
      }
      s.shakeTimer = isFinisher ? 0.3 : 0.16;

      if (t.hitCount >= t.maxHits) {
        t.active = false;
        t.mesh.visible = false;
        spawnBurst(
          t.mesh.position,
          isFinisher ? 0xf59e0b : t.stage === 4 ? 0x10b981 : 0xf43f5e,
          isFinisher ? 1.5 : 1.0
        );
        triggerShockwave(t.mesh.position, isFinisher ? 0xf59e0b : 0x38bdf8);
      } else {
        spawnBurst(t.mesh.position, isParryCounter ? 0x10b981 : 0xfbbf24, 0.75);
        triggerShockwave(t.mesh.position, 0xfbbf24);
        if (t.rig) {
          t.rig.torso.rotation.x = -0.45;
          setTimeout(() => {
            if (t.active && t.rig) t.rig.torso.rotation.x = 0;
          }, 160);
        }
      }

      const stageTargets = targetEntities.filter((x) => x.stage === t.stage);
      const isBossStage = t.stage === 2 || t.stage === 3;
      const clearedInStage = isBossStage
        ? t.hitCount
        : stageTargets.filter((x) => !x.active).length;
      const stageTotal = isBossStage ? t.maxHits : stageTargets.length;
      const stageCompleted = stageTargets.every((x) => !x.active);
      const titanEntity = targetEntities[titanIdx];
      const bossHpPct = titanEntity
        ? Math.max(0, Math.round(((titanEntity.maxHits - titanEntity.hitCount) / titanEntity.maxHits) * 100))
        : 0;

      s.onMissionEvent?.({
        missionIndex: t.stage,
        clearedInStage,
        stageTotal,
        stageCompleted,
        bossHpPct,
        comboCount: s.comboCount,
        focusPct: s.focusPct,
        heroHpPct: s.heroHpPct,
        isParryCounter,
        isFinisher,
      });
    };

    const getNearestTarget = (stageIdx: number) => {
      const candidates = targetEntities.filter((t) => t.active && t.stage === stageIdx);
      if (!candidates.length) return null;
      let nearest = candidates[0];
      let minDist = stateRef.current.swingState.pos.distanceTo(nearest.mesh.position);
      for (let i = 1; i < candidates.length; i++) {
        const d = stateRef.current.swingState.pos.distanceTo(candidates[i].mesh.position);
        if (d < minDist) {
          minDist = d;
          nearest = candidates[i];
        }
      }
      return nearest;
    };

    const fireAttack = (isParry = false, isFinisher = false) => {
      const s = stateRef.current;
      if (!s.campaignActive) return;

      if (isParry) {
        const parrying = targetEntities.find(
          (t) => t.active && t.stage === s.activeMissionIdx && t.parryWindow > 0
        );
        const fallback = getNearestTarget(s.activeMissionIdx);
        const chosen = parrying || fallback;
        if (chosen) applyDamage(chosen, parrying ? 2 : 1, true, Boolean(parrying), false);
        return;
      }

      if (isFinisher) {
        const target = getNearestTarget(s.activeMissionIdx);
        if (target) applyDamage(target, 3, true, false, true);
        return;
      }

      const nearest = getNearestTarget(s.activeMissionIdx);
      if (nearest) applyDamage(nearest, 1, true, false, false);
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
        s.swingState.yaw -= e.movementX * 0.0035;
        s.swingState.pitch = Math.max(-0.85, Math.min(0.65, s.swingState.pitch - e.movementY * 0.0025));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.freeRoam) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, input, textarea, [data-hud-interactive]")) return;
      if (e.button === 2) {
        s.rightMouseSwing = true;
        return;
      }
      s.draggingLook = true;
      s.dragDistance = 0;
    };

    const onPointerUp = (e: PointerEvent) => {
      const s = stateRef.current;
      if (e.button === 2) {
        s.rightMouseSwing = false;
        return;
      }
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
          applyDamage(target, 1, true);
          return;
        }
      }
      fireAttack(false, false);
    };

    const onContextMenu = (e: MouseEvent) => {
      if (stateRef.current.freeRoam) e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      stateRef.current.keys.add(e.key.toLowerCase());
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
    window.addEventListener("contextmenu", onContextMenu);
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
      const rawDt = Math.min((now - prevTime) * 0.001, 0.05);
      prevTime = now;
      const elapsed = (now - startTime) * 0.001;
      const s = stateRef.current;

      if (s.slowMoTimer > 0) s.slowMoTimer = Math.max(0, s.slowMoTimer - rawDt);
      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - rawDt);
      if (s.poseStrikeTimer > 0) s.poseStrikeTimer = Math.max(0, s.poseStrikeTimer - rawDt);

      const timeScale = s.slowMoTimer > 0 ? 0.28 : 1.0;
      const dt = rawDt * timeScale;

      if (s.theme !== lastAppliedTheme) applyLightingPreset(s.theme);
      if (skyUniforms["time"] && !reducedMotion) skyUniforms["time"].value = elapsed;
      if (!reducedMotion) water.material.uniforms["time"].value += dt * 0.6;
      s.mouseSmooth.lerp(s.mouseTarget, 0.08);

      // Process Reset & Combat Queues cleanly
      if (s.pendingResetStage !== null) {
        const fromStage = s.pendingResetStage;
        s.pendingResetStage = null;
        for (const te of targetEntities) {
          if (te.stage >= fromStage) {
            te.active = true;
            te.hitCount = 0;
            te.parryWindow = 0;
            te.stunTimer = 0;
            te.mesh.scale.setScalar(1);
          }
        }
      }
      if (s.attackQueued > 0) {
        s.attackQueued -= 1;
        fireAttack(false, false);
      }
      if (s.parryQueued > 0) {
        s.parryQueued -= 1;
        fireAttack(true, false);
      }
      if (s.finisherQueued > 0) {
        s.finisherQueued -= 1;
        fireAttack(false, true);
      }

      // Villain AI & Parry Warning Window Tick
      let anyParryWindow = false;
      targetEntities.forEach((te) => {
        if (!s.campaignActive) {
          te.mesh.visible = false;
          return;
        }
        te.mesh.visible = te.active && (te.stage === s.activeMissionIdx || te.stage === s.activeMissionIdx + 1);
        if (!te.mesh.visible) return;

        if (!te.isVillain) {
          if (!reducedMotion) te.mesh.rotation.z = elapsed * 1.15;
          return;
        }

        const rig = te.rig!;
        // Face hero dynamically
        const dx = s.swingState.pos.x - te.mesh.position.x;
        const dz = s.swingState.pos.z - te.mesh.position.z;
        te.mesh.rotation.y = Math.atan2(dx, dz);

        if (te.stage === s.activeMissionIdx) {
          if (te.stunTimer > 0) {
            te.stunTimer = Math.max(0, te.stunTimer - dt);
            rig.telegraphRing.visible = false;
            rig.coreMat.emissiveIntensity = 0.4;
          } else {
            rig.coreMat.emissiveIntensity = 1.6;
            te.parryTimer -= dt;
            if (te.parryTimer <= 0 && te.parryWindow <= 0) {
              te.parryWindow = 1.35;
              te.parryTimer = te.stage === 3 ? 3.2 : 4.2;
            }
            if (te.parryWindow > 0) {
              te.parryWindow = Math.max(0, te.parryWindow - dt);
              anyParryWindow = true;
              rig.telegraphRing.visible = true;
              const ringPulse = 1 + Math.sin(elapsed * 22) * 0.22;
              rig.telegraphRing.scale.setScalar(ringPulse);
              rig.rightArm.rotation.x = -1.9;
              if (te.parryWindow === 0 && s.swingState.pos.distanceTo(te.mesh.position) < 16) {
                // Villain attack grazes hero if close and un-parried
                s.heroHpPct = Math.max(25, s.heroHpPct - 10);
                s.comboCount = 0;
                s.shakeTimer = 0.14;
              }
            } else {
              rig.telegraphRing.visible = false;
              const walk = Math.sin(elapsed * 4.5 + te.id);
              rig.rightArm.rotation.x = walk * 0.5;
              rig.leftArm.rotation.x = -walk * 0.5;
            }
          }
          if (rig.shieldOrb && !reducedMotion) {
            rig.shieldOrb.rotation.y = elapsed * 1.2;
            rig.shieldOrb.rotation.x = elapsed * 0.7;
          }
        }
      });

      let activeSpeedKmh = 75;
      let yawDeg = 0;

      if (s.freeRoam) {
        const keys = s.keys;
        const turnInput =
          (keys.has("a") || keys.has("arrowleft") ? 1 : 0) -
          (keys.has("d") || keys.has("arrowright") ? 1 : 0);
        const forwardInput =
          (keys.has("w") || keys.has("arrowup") ? 1 : 0) -
          (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
        const climbInput = (keys.has(" ") ? 1 : 0) - (keys.has("c") ? 1 : 0);
        const boost = keys.has("shift");
        const wantSwing =
          s.swingHoldActive ||
          s.rightMouseSwing ||
          keys.has("j") ||
          (keys.has("shift") && forwardInput > 0 && s.swingState.pos.y > 7);

        if (Math.abs(forwardInput) > 0 || Math.abs(turnInput) > 0 || wantSwing) {
          s.targetFly = null;
        }
        if (s.targetFly) {
          s.swingState.pos.lerp(s.targetFly, 0.08);
          if (s.swingState.pos.distanceTo(s.targetFly) < 3.0) {
            s.targetFly = null;
            s.onClearFlyRequest?.();
          }
        } else {
          stepHeroPhysics(
            s.swingState,
            cityAssets.buildings,
            forwardInput,
            turnInput,
            climbInput,
            boost,
            wantSwing,
            cityAssets.anchors,
            dt
          );
        }

        // Update 3D Articulated Cyber-Spider Hero Mesh & Pose
        heroRig.root.visible = true;
        heroRig.root.position.copy(s.swingState.pos);
        heroRig.root.rotation.set(s.swingState.pitch, s.swingState.yaw, s.swingState.roll, "YXZ");

        const hSpeed = s.swingState.vel.length();
        const mode =
          s.poseStrikeTimer > 0
            ? "strike"
            : s.swingState.attached
              ? "swing"
              : s.swingState.glideDeployed
                ? "glide"
                : hSpeed > 4 && s.swingState.pos.y <= 3.8
                  ? "sprint"
                  : "idle";
        animateHeroRig(heroRig, mode, elapsed, s.swingState.glideDeployed ? 1 : 0);

        // Update 3D Silk Web Tether Line during Pendulum Swing!
        if (s.swingState.attached) {
          heroRig.rightHandTip.getWorldPosition(_wristWorld);
          silkPositions[0] = _wristWorld.x;
          silkPositions[1] = _wristWorld.y;
          silkPositions[2] = _wristWorld.z;
          silkPositions[3] = s.swingState.anchor.x;
          silkPositions[4] = s.swingState.anchor.y;
          silkPositions[5] = s.swingState.anchor.z;
          silkGeo.attributes.position.needsUpdate = true;
          silkLine.visible = true;
        } else {
          silkLine.visible = false;
        }

        // Wingtip Slipstream Contrails
        const showTrails = s.swingState.attached || s.swingState.glideDeployed || hSpeed > 18;
        leftTrailLine.visible = showTrails;
        rightTrailLine.visible = showTrails;
        if (showTrails) {
          for (let i = trailSegs - 1; i > 0; i--) {
            leftTrailArr[i * 3] = leftTrailArr[(i - 1) * 3];
            leftTrailArr[i * 3 + 1] = leftTrailArr[(i - 1) * 3 + 1];
            leftTrailArr[i * 3 + 2] = leftTrailArr[(i - 1) * 3 + 2];
            rightTrailArr[i * 3] = rightTrailArr[(i - 1) * 3];
            rightTrailArr[i * 3 + 1] = rightTrailArr[(i - 1) * 3 + 1];
            rightTrailArr[i * 3 + 2] = rightTrailArr[(i - 1) * 3 + 2];
          }
          _v1.set(-1.9, 1.4, 0.2).applyEuler(heroRig.root.rotation).add(heroRig.root.position);
          _v2.set(1.9, 1.4, 0.2).applyEuler(heroRig.root.rotation).add(heroRig.root.position);
          leftTrailArr[0] = _v1.x;
          leftTrailArr[1] = _v1.y;
          leftTrailArr[2] = _v1.z;
          rightTrailArr[0] = _v2.x;
          rightTrailArr[1] = _v2.y;
          rightTrailArr[2] = _v2.z;
          leftTrailGeo.attributes.position.needsUpdate = true;
          rightTrailGeo.attributes.position.needsUpdate = true;
        }

        // Dynamic Speed Camera + Insomniac FOV Widening + Impact Shake
        const camBack = 9.5 + Math.min(hSpeed * 0.14, 7.5);
        _v1.set(Math.sin(s.swingState.yaw) * camBack, 3.8 + s.swingState.pitch * 3.2, Math.cos(s.swingState.yaw) * camBack);
        _camDesired.copy(s.swingState.pos).add(_v1);
        _camDesired.y = Math.max(_camDesired.y, 2.8);
        if (s.shakeTimer > 0) {
          _camDesired.x += (Math.random() - 0.5) * 0.9;
          _camDesired.y += (Math.random() - 0.5) * 0.9;
        }
        camera.position.lerp(_camDesired, 0.14);

        _lookTarget
          .copy(s.swingState.pos)
          .add(_v2.set(-Math.sin(s.swingState.yaw) * 14, 2.0, -Math.cos(s.swingState.yaw) * 14));
        camera.lookAt(_lookTarget);

        const targetFov = 58 + Math.min(hSpeed * 0.36, 18);
        if (Math.abs(camera.fov - targetFov) > 0.25) {
          camera.fov += (targetFov - camera.fov) * 0.1;
          camera.updateProjectionMatrix();
        }

        // Proximity Ring / Satellite Fly-Through Capture
        if (s.campaignActive) {
          for (const te of targetEntities) {
            if (te.active && te.stage === s.activeMissionIdx && !te.isVillain) {
              if (s.swingState.pos.distanceTo(te.mesh.position) <= te.radius) {
                applyDamage(te, 1, false);
              }
            }
          }
        }

        activeSpeedKmh = Math.round(hSpeed * 3.6);
        yawDeg = THREE.MathUtils.radToDeg(s.swingState.yaw);
      } else {
        heroRig.root.visible = false;
        silkLine.visible = false;
        leftTrailLine.visible = false;
        rightTrailLine.visible = false;
        if (Math.abs(camera.fov - 58) > 0.2) {
          camera.fov += (58 - camera.fov) * 0.1;
          camera.updateProjectionMatrix();
        }

        const prevScroll = s.scrollSmooth;
        s.scrollSmooth += (s.scrollTarget - s.scrollSmooth) * 0.08;
        s.swingState.pos.copy(camera.position);

        const splineT = Math.min(Math.max(s.scrollSmooth * 0.92, 0), 0.95);
        camCurve.getPointAt(splineT, _camDesired);
        camCurve.getPointAt(Math.min(splineT + 0.05, 0.99), _lookTarget);

        camera.position.set(
          _camDesired.x + s.mouseSmooth.x * 2.4,
          _camDesired.y + s.mouseSmooth.y * 1.1,
          _camDesired.z
        );
        _lookTarget.x += s.mouseSmooth.x * 1.8;
        _lookTarget.y -= 2.2 - s.mouseSmooth.y * 0.9;
        camera.lookAt(_lookTarget);

        const deltaScroll = Math.abs(s.scrollTarget - prevScroll);
        activeSpeedKmh = Math.round(75 + Math.min(deltaScroll * 1800, 175));
        yawDeg = THREE.MathUtils.radToDeg(
          Math.atan2(_lookTarget.x - camera.position.x, camera.position.z - _lookTarget.z)
        );
      }

      // Beams, Shockwave & Particles Decay
      if (beamTimer > 0) {
        beamTimer = Math.max(0, beamTimer - rawDt);
        beamMat.opacity = beamTimer / 0.24;
      } else {
        beamMat.opacity = 0;
      }

      if (shockTimer > 0) {
        shockTimer = Math.max(0, shockTimer - rawDt);
        const progress = 1 - shockTimer / 0.36;
        shockMesh.scale.setScalar(1 + progress * 9.5);
        shockMat.opacity = 1 - progress;
      } else {
        shockMat.opacity = 0;
      }

      let anyBurst = false;
      for (let i = 0; i < particleCount; i++) {
        if (pLife[i] > 0) {
          anyBurst = true;
          pLife[i] -= rawDt;
          pPos[i * 3] += pVel[i * 3] * rawDt;
          pPos[i * 3 + 1] += pVel[i * 3 + 1] * rawDt;
          pPos[i * 3 + 2] += pVel[i * 3 + 2] * rawDt;
          pVel[i * 3 + 1] -= 11.0 * rawDt;
          if (pLife[i] <= 0) pPos[i * 3 + 1] = -999;
        }
      }
      if (anyBurst) pGeo.attributes.position.needsUpdate = true;

      if (!reducedMotion) {
        cityHalo.rotation.y = elapsed * 0.16;
        cityHalo.rotation.x = Math.sin(elapsed * 0.25) * 0.15;
        cityAssets.updateDynamicTraffic(dt, elapsed);
      }

      if (elapsed - lastTelemetryPush > 0.08) {
        lastTelemetryPush = elapsed;
        const missionTargets = s.campaignActive
          ? targetEntities.filter((t) => t.active && t.stage === s.activeMissionIdx)
          : [];

        const waypoints: ProjectedWaypoint[] = s.campaignActive
          ? missionTargets.map((mt) => {
              _v1.copy(mt.mesh.position);
              if (mt.isVillain) _v1.y += mt.stage === 3 ? 9 : 4.2;
              const distMeters = Math.round(camera.position.distanceTo(_v1) * 2.5);
              _v1.project(camera);
              const inFront = _v1.z < 1 && _v1.z > -1;
              const xPct = (_v1.x * 0.5 + 0.5) * 100;
              const yPct = (-_v1.y * 0.5 + 0.5) * 100;
              return {
                id: `m-${mt.stage}-${mt.id}`,
                sectionId: CITY_LANDMARKS[mt.stage]?.sectionId || "spawn",
                title: mt.parryWindow > 0 ? `PARRY [R]! · ${mt.label}` : mt.label,
                subtitle: mt.isVillain ? "[F] Zip-Strike" : "Swing Through",
                trackKey: CITY_LANDMARKS[mt.stage]?.trackKey || "01-spawn-intro",
                xp: mt.isVillain ? "VILLAIN" : "GATE",
                xPct,
                yPct,
                distMeters,
                visible: inFront && xPct >= 5 && xPct <= 95 && yPct >= 14 && yPct <= 84,
                color: mt.stage === 1 || mt.stage === 3 ? "amber" : mt.stage === 4 ? "emerald" : "cyan",
                isMissionTarget: true,
                isParrying: mt.parryWindow > 0,
              };
            })
          : CITY_LANDMARKS.map((lm) => {
              _v1.set(lm.pos[0], lm.pos[1] + 2.5, lm.pos[2]);
              const distMeters = Math.round(camera.position.distanceTo(_v1) * 2.5);
              _v1.project(camera);
              const inFront = _v1.z < 1 && _v1.z > -1;
              const xPct = (_v1.x * 0.5 + 0.5) * 100;
              const yPct = (-_v1.y * 0.5 + 0.5) * 100;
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
          altitudeM: Math.round(s.swingState.pos.y * 3.0),
          yawDeg,
          swinging: s.swingState.attached,
          parryWindowActive: anyParryWindow,
          focusPct: s.focusPct,
          heroHpPct: s.heroHpPct,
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
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      envRT?.dispose();
      pmrem.dispose();
      waterNormals.dispose();
      waterGeo.dispose();
      cityAssets.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      leftTrailGeo.dispose();
      rightTrailGeo.dispose();
      silkGeo.dispose();
      silkMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      trailMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (!webglReady) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 bg-gradient-to-b from-[#0b132b] via-[#1d2d50] to-[#0f172a]"
      />
    );
  }

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 -z-20 overflow-hidden" />;
}
