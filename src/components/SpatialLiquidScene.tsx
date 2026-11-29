"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { SMAAPass } from "three/examples/jsm/postprocessing/SMAAPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import type { VoiceTrackKey, WorldId } from "@/data/portfolioData";
import { buildExpandedBengaluruCity } from "@/engine/cityGenerator";
import { createOpticalFlareTexture } from "@/engine/pbrMaterials";
import {
  animateHeroRig,
  animateVillainRig,
  attachRealHeroGlb,
  attachRealVillainGlb,
  createSpiderHeroRig,
  createVillainRig,
  type ArticulatedVillainRig,
  type HeroAttackStyle,
  type VillainArchetype,
} from "@/engine/characterRigs";
import { loadCityGlbPack } from "@/engine/glbAssets";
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

export interface CombatPopup {
  id: number;
  text: string;
  tone: "gold" | "purple" | "emerald" | "rose" | "cyan";
  xPct: number;
  yPct: number;
  alpha: number;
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
  combatPopups?: CombatPopup[];
  combatFlash?: "none" | "damage" | "parry" | "finisher" | "symbiote";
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
  symbioteMode?: boolean;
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
  archetype?: VillainArchetype;
  active: boolean;
  isVillain: boolean;
  hitCount: number;
  maxHits: number;
  radius: number;
  baseScale: number;
  basePos: THREE.Vector3;
  knockVel: THREE.Vector3;
  mesh: THREE.Object3D;
  rig?: ArticulatedVillainRig;
  parryTimer: number;
  parryWindow: number;
  stunTimer: number;
  hurtTimer: number;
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
    subtitle: "Act 0 · Spider-Tower",
    trackKey: "01-spawn-intro",
    xp: "SPAWN",
    pos: [-26, 26, 22],
    color: "cyan",
  },
  {
    id: "wp-w1",
    sectionId: "world-1",
    title: "BRIDGE DISTRICT",
    subtitle: "Syndicate & Electro",
    trackKey: "02-world1-2024",
    xp: "ACT I–III",
    pos: [28, 30, -82],
    color: "cyan",
  },
  {
    id: "wp-w2",
    sectionId: "world-2",
    title: "SIH AI TOWER",
    subtitle: "Rhino & Doc Octo-Arm",
    trackKey: "04-world2-systems",
    xp: "ACT IV–V",
    pos: [-28, 34, -168],
    color: "indigo",
  },
  {
    id: "wp-znow",
    sectionId: "znow",
    title: "ZNOW KORAMANGALA",
    subtitle: "Symbiote Outbreak",
    trackKey: "07-symbiote-siege",
    xp: "ACT VII",
    pos: [28, 42, -238],
    color: "amber",
  },
  {
    id: "wp-lk",
    sectionId: "localkart",
    title: "VENOM BAYFRONT CITADEL",
    subtitle: "Final Venom Showdown",
    trackKey: "08-venom-showdown",
    xp: "VENOM",
    pos: [-28, 44, -295],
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
  symbioteMode = false,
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
    symbioteMode,
    prevSymbioteMode: false,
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
    hitStopTimer: 0,
    shakeTimer: 0,
    poseStrikeTimer: 0,
    attackStyle: "hook" as HeroAttackStyle,
    combatFlash: "none" as "none" | "damage" | "parry" | "finisher" | "symbiote",
    combatFlashTimer: 0,
    popups: [] as { id: number; text: string; tone: CombatPopup["tone"]; worldPos: THREE.Vector3; life: number; maxLife: number }[],
    nextPopupId: 1,
    snapCameraNextFrame: false,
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
    s.symbioteMode = symbioteMode;
    s.swingHoldActive = swingHoldActive;
    s.onTelemetry = onTelemetry;
    s.onClearFlyRequest = onClearFlyRequest;
    s.onMissionEvent = onMissionEvent;

    if (enteringCampaign) {
      const startCoords: [number, number, number][] = [
        [0, 20, 38],
        [-1.8, 7.02, -45.5],
        [0, 14, -104],
        [-2.0, 1.52, -149],
        [-1.8, 7.02, -168.5],
        [0, 20, -196],
        [0, 8.5, -230],
        [-1.8, 7.02, -290.8],
      ];
      const sp = startCoords[activeMissionIdx] ?? [0, 20, 38];
      s.pendingResetStage = activeMissionIdx;
      s.swingState.pos.set(sp[0], sp[1], sp[2]);
      const groundDuel = activeMissionIdx === 1 || activeMissionIdx === 3 || activeMissionIdx === 4 || activeMissionIdx === 7;
      s.swingState.vel.set(0, groundDuel ? 0 : 2, groundDuel ? 0 : -15);
      s.swingState.yaw = groundDuel ? -0.18 : 0;
      s.swingState.pitch = groundDuel ? 0 : -0.04;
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
      s.snapCameraNextFrame = true;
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
    symbioteMode,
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

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.72;
    renderer.domElement.className = "h-full w-full block";
    renderer.domElement.setAttribute("data-webgl-canvas", "true");
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x090f20, 0.0028);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(window.innerHeight, 1), 0.5, 1600);

    // 1. GTA-6 Post-Processing Pipeline: Render -> Ground-Truth AO -> Optical Bloom -> SMAA -> ACES Output
    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.setSize(window.innerWidth, window.innerHeight);
    const renderPass = new RenderPass(scene, camera);
    const gtaoPass = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
    gtaoPass.output = GTAOPass.OUTPUT.Default;
    gtaoPass.blendIntensity = 0.5;
    gtaoPass.updateGtaoMaterial({
      radius: 0.45,
      distanceExponent: 1.8,
      thickness: 1.35,
      scale: 1.0,
      samples: 12,
    });
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.16,
      0.32,
      1.05
    );
    const smaaPass = new SMAAPass();
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(gtaoPass);
    composer.addPass(bloomPass);
    composer.addPass(smaaPass);
    composer.addPass(outputPass);

    // 2. Fallback Sky + Real CC0 Poly Haven HDRI Skybox (Shanghai Bund Dusk & JHB Golden Sunset) + Harbor Water
    const sky = new Sky();
    sky.scale.setScalar(5500);
    scene.add(sky);

    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value = 5.0;
    skyUniforms["rayleigh"].value = 2.4;
    skyUniforms["mieCoefficient"].value = 0.004;
    skyUniforms["mieDirectionalG"].value = 0.78;
    if (skyUniforms["cloudCoverage"]) skyUniforms["cloudCoverage"].value = 0.48;
    if (skyUniforms["cloudDensity"]) skyUniforms["cloudDensity"].value = 0.52;
    if (skyUniforms["cloudElevation"]) skyUniforms["cloudElevation"].value = 0.65;

    const waterNormals = createWaterNormalTexture();
    const waterGeo = new THREE.PlaneGeometry(520, 420);
    const water = new Water(waterGeo, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals,
      sunDirection: new THREE.Vector3(),
      sunColor: 0xfdba74,
      waterColor: 0x040d1a,
      distortionScale: 1.9,
      fog: true,
    });
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.25, -490);
    scene.add(water);

    const hemiLight = new THREE.HemisphereLight(0xf4b2c7, 0x0b101b, 1.15);
    const sunLight = new THREE.DirectionalLight(0xffedd5, 2.35);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 380;
    sunLight.shadow.camera.left = -95;
    sunLight.shadow.camera.right = 95;
    sunLight.shadow.camera.top = 95;
    sunLight.shadow.camera.bottom = -95;
    sunLight.shadow.bias = -0.0004;

    const flareTex = createOpticalFlareTexture();
    const sunFlareMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: 0xffdcb8,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const sunFlareSprite = new THREE.Sprite(sunFlareMat);
    sunFlareSprite.scale.set(95, 95, 1);
    sunLight.add(sunFlareSprite);

    const cityRimLight = new THREE.DirectionalLight(0x60a5fa, 1.05);
    cityRimLight.position.set(-60, 50, -120);

    // Localized Cinema Character Key & Arena Rim Lights (subtle fill with zero specular blowout!)
    const heroKeyLight = new THREE.PointLight(0xe0f2fe, 4.5, 48, 1.5);
    const arenaBounceLight = new THREE.PointLight(0xfdba74, 3.8, 60, 1.5);
    scene.add(hemiLight, sunLight, sunLight.target, cityRimLight, heroKeyLight, arenaBounceLight);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const hdrLoader = new HDRLoader();
    const hdrCache: Partial<Record<"light" | "dark", THREE.DataTexture>> = {};
    let disposed = false;
    let envRT: THREE.WebGLRenderTarget | null = null;
    const sunVec = new THREE.Vector3();
    let lastAppliedTheme: "light" | "dark" | null = null;

    const bindHdrEnvironment = (currentTheme: "light" | "dark", hdrTex: THREE.DataTexture) => {
      if (disposed) return;
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const oldRT = envRT;
      envRT = pmrem.fromEquirectangular(hdrTex);
      scene.environment = envRT.texture;
      scene.background = hdrTex;
      scene.backgroundBlurriness = 0.01;
      scene.backgroundIntensity = currentTheme === "light" ? 0.92 : 0.64;
      scene.environmentIntensity = currentTheme === "light" ? 0.78 : 0.72;
      const rotY = currentTheme === "light" ? 1.45 : 3.95;
      scene.backgroundRotation.set(0, rotY, 0);
      scene.environmentRotation.set(0, rotY, 0);
      sky.visible = false;
      oldRT?.dispose();
    };

    const loadHdrForTheme = (targetTheme: "light" | "dark") => {
      if (hdrCache[targetTheme]) {
        if (stateRef.current.theme === targetTheme) {
          bindHdrEnvironment(targetTheme, hdrCache[targetTheme]!);
        }
        return;
      }
      const path = targetTheme === "light" ? "/assets/pbr/sunset_jhb_1k.hdr" : "/assets/pbr/shanghai_bund_1k.hdr";
      hdrLoader.load(
        path,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          hdrCache[targetTheme] = tex;
          if (stateRef.current.theme === targetTheme) {
            bindHdrEnvironment(targetTheme, tex);
          }
        },
        undefined,
        () => {
          // Fallback cleanly to procedural Sky if HDR load fails
          sky.visible = true;
        }
      );
    };

    const applyLightingPreset = (currentTheme: "light" | "dark") => {
      // Off-axis golden-hour solar azimuth casting long architectural shadows across Broadway
      const elev = currentTheme === "light" ? 18.0 : 7.5;
      const phi = THREE.MathUtils.degToRad(90 - elev);
      const theta = THREE.MathUtils.degToRad(118);
      sunVec.setFromSphericalCoords(1, phi, theta);
      skyUniforms["sunPosition"].value.copy(sunVec);
      water.material.uniforms["sunDirection"].value.copy(sunVec).normalize();

      if (currentTheme === "light") {
        renderer.toneMappingExposure = 0.78;
        skyUniforms["rayleigh"].value = 1.6;
        skyUniforms["turbidity"].value = 4.2;
        fog.color.setHex(0xb8a498);
        fog.density = 0.0014;
        water.material.uniforms["waterColor"].value.setHex(0x0c4a6e);
        water.material.uniforms["sunColor"].value.setHex(0xfef3c7);
        hemiLight.intensity = 1.15;
        sunLight.intensity = 2.15;
        bloomPass.strength = 0.14;
      } else {
        renderer.toneMappingExposure = 0.84;
        skyUniforms["rayleigh"].value = 2.6;
        skyUniforms["turbidity"].value = 6.2;
        fog.color.setHex(0x070b17);
        fog.density = 0.0016;
        water.material.uniforms["waterColor"].value.setHex(0x040d1b);
        water.material.uniforms["sunColor"].value.setHex(0xf9a8d4);
        hemiLight.intensity = 0.95;
        sunLight.intensity = 1.85;
        bloomPass.strength = 0.16;
      }

      if (hdrCache[currentTheme]) {
        bindHdrEnvironment(currentTheme, hdrCache[currentTheme]!);
      } else {
        sky.visible = true;
        if (skyUniforms["showSunDisc"]) skyUniforms["showSunDisc"].value = 0.0;
        const oldRT = envRT;
        envRT = pmrem.fromScene(sky as unknown as THREE.Scene, 0.04);
        scene.environment = envRT.texture;
        scene.background = null;
        oldRT?.dispose();
        loadHdrForTheme(currentTheme);
      }
      lastAppliedTheme = currentTheme;
    };
    applyLightingPreset(stateRef.current.theme);

    // 3. Expanded PBR Real-World Metropolis
    const cityAssets = buildExpandedBengaluruCity(scene);

    // Overhead Emerald/Cyan Geohash Satellite Ring above Citadel
    const haloGeo = new THREE.TorusGeometry(9.0, 0.55, 20, 80);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const cityHalo = new THREE.Mesh(haloGeo, haloMat);
    cityHalo.position.set(0, 38, -315);
    scene.add(cityHalo);

    // 4. Sculpted Anatomical Spider-Man + Contrails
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

    // 5. Pooled Silk Tether, Web-Strike Beam, Shockwave Ring & Spark Bursts
    const silkPositions = new Float32Array(6);
    const silkGeo = new THREE.BufferGeometry();
    silkGeo.setAttribute("position", new THREE.BufferAttribute(silkPositions, 3));
    const silkMat = new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.96 });
    const silkLine = new THREE.Line(silkGeo, silkMat);
    silkLine.frustumCulled = false;
    silkLine.visible = false;
    scene.add(silkLine);

    const beamPositions = new Float32Array(6);
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute("position", new THREE.BufferAttribute(beamPositions, 3));
    const beamMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
    const beamLine = new THREE.Line(beamGeo, beamMat);
    beamLine.frustumCulled = false;
    scene.add(beamLine);
    let beamTimer = 0;

    const shockGeo = new THREE.TorusGeometry(1.5, 0.24, 10, 40);
    shockGeo.rotateX(Math.PI / 2);
    const shockMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0 });
    const shockMesh = new THREE.Mesh(shockGeo, shockMat);
    scene.add(shockMesh);
    let shockTimer = 0;

    const particleCount = 220;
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
        pPos[i * 3 + 1] = origin.y + 1.8;
        pPos[i * 3 + 2] = origin.z;
        const theta = Math.random() * Math.PI * 2;
        const speed = (11 + Math.random() * 25) * power;
        pVel[i * 3] = Math.cos(theta) * speed;
        pVel[i * 3 + 1] = (Math.random() - 0.1) * speed;
        pVel[i * 3 + 2] = Math.sin(theta) * speed;
        pLife[i] = 0.5 + Math.random() * 0.42;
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

    // 6. All 8 Story Acts
    const targetEntities: TargetEntity[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    const addVillainTarget = (
      stage: number,
      id: number,
      label: string,
      archetype: VillainArchetype,
      coords: [number, number, number],
      maxHits: number,
      radius: number
    ) => {
      const rig = createVillainRig(archetype);
      rig.root.position.set(coords[0], coords[1], coords[2]);
      scene.add(rig.root);
      const tIdx = targetEntities.length;
      rig.root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.targetIdx = tIdx;
          clickableMeshes.push(child);
        }
      });
      targetEntities.push({
        stage,
        id,
        label,
        archetype,
        active: true,
        isVillain: true,
        hitCount: 0,
        maxHits,
        radius,
        baseScale: rig.root.scale.x,
        basePos: new THREE.Vector3(coords[0], coords[1], coords[2]),
        knockVel: new THREE.Vector3(),
        mesh: rig.root,
        rig,
        parryTimer: 1.6 + id * 0.85,
        parryWindow: 0,
        stunTimer: 0,
        hurtTimer: 0,
      });
    };

    const ringGeo = new THREE.TorusGeometry(4.6, 0.38, 14, 44);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00d8ff });
    [
      [0, 22, 10],
      [-7, 25, -22],
      [7, 24, -52],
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
        baseScale: 1,
        basePos: new THREE.Vector3(c[0], c[1], c[2]),
        knockVel: new THREE.Vector3(),
        mesh: m,
        parryTimer: 99,
        parryWindow: 0,
        stunTimer: 0,
        hurtTimer: 0,
      });
    });

    addVillainTarget(1, 0, "SYNDICATE RAIDER 01", "enforcer", [-7, 7.02, -52], 1, 6.5);
    addVillainTarget(1, 1, "SYNDICATE RAIDER 02", "enforcer", [7, 7.02, -52], 1, 6.5);
    addVillainTarget(1, 2, "BRIDGE STRIKER 03", "enforcer", [-10, 1.52, -74], 1, 6.5);
    addVillainTarget(1, 3, "AVENUE GUARD 04", "enforcer", [10, 1.52, -88], 1, 6.5);
    addVillainTarget(2, 0, "ELECTRO SURGE", "electro", [0, 14, -124], 4, 8.5);
    addVillainTarget(3, 0, "IRON RHINO", "rhino", [-6, 1.52, -158], 5, 9.5);
    addVillainTarget(4, 0, "DOC OCTO-ARM", "ock", [0, 7.02, -175], 5, 9.0);
    addVillainTarget(5, 0, "SKY GOBLIN", "goblin", [-7, 21, -206], 2, 8.0);
    addVillainTarget(5, 1, "KRAVEN HUNTER", "kraven", [10, 1.52, -214], 2, 7.5);
    addVillainTarget(6, 0, "SYMBIOTE SPAWN 01", "enforcer", [-11, 1.52, -242], 2, 6.5);
    addVillainTarget(6, 1, "SYMBIOTE SPAWN 02", "enforcer", [11, 1.52, -248], 2, 6.5);
    addVillainTarget(6, 2, "SYMBIOTE ALPHA 03", "kraven", [6, 1.52, -258], 2, 7.0);

    const venomIdx = targetEntities.length;
    addVillainTarget(7, 0, "VENOM · SYMBIOTE OVERLORD", "venom", [0, 7.02, -298], 8, 12.0);

    loadCityGlbPack()
      .then((pack) => {
        if (disposed) return;
        attachRealHeroGlb(heroRig, pack);
        heroRig.setSymbioteMode(stateRef.current.symbioteMode);
        cityAssets.upgradeCityWithRealGlbs(pack);
        targetEntities.forEach((te, tIdx) => {
          if (!te.isVillain || !te.rig || !te.archetype) return;
          attachRealVillainGlb(te.rig, te.archetype, pack);
          te.rig.root.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.userData.targetIdx = tIdx;
              clickableMeshes.push(child);
            }
          });
        });
      })
      .catch(() => {
        // Fallback rigs stay active seamlessly if static GLB load is skipped
      });

    const camCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 24, 58),
      new THREE.Vector3(10, 20, -25),
      new THREE.Vector3(-12, 22, -110),
      new THREE.Vector3(11, 25, -180),
      new THREE.Vector3(-8, 28, -245),
      new THREE.Vector3(0, 34, -305),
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
      baseDamage: number,
      zipStrike: boolean,
      isParryCounter = false,
      isFinisher = false
    ) => {
      if (!t.active) return;
      const s = stateRef.current;
      const symbioteBoost = s.symbioteMode && !isParryCounter && !isFinisher ? 2 : 1;
      const damage = baseDamage * symbioteBoost;

      if (zipStrike) {
        beamPositions[0] = s.swingState.pos.x;
        beamPositions[1] = s.swingState.pos.y + 1.5;
        beamPositions[2] = s.swingState.pos.z;
        beamPositions[3] = t.mesh.position.x;
        beamPositions[4] = t.mesh.position.y + 2.4;
        beamPositions[5] = t.mesh.position.z;
        beamGeo.attributes.position.needsUpdate = true;
        beamMat.color.setHex(
          isFinisher ? 0xf59e0b : s.symbioteMode ? 0xa855f7 : isParryCounter ? 0x10b981 : 0x38bdf8
        );
        beamMat.opacity = 1;
        beamTimer = 0.24;

        s.swingState.attached = false;
        s.swingState.glideDeployed = false;
        s.swingState.strikeDashTimer = 0.44;
        const zStandOff = t.stage === 7 ? 5.6 : t.stage === 4 ? 5.4 : 5.2;
        s.swingState.strikeTarget.set(
          t.mesh.position.x - 1.55,
          Math.max(t.mesh.position.y, 1.52),
          t.mesh.position.z + zStandOff
        );
        const dx = t.mesh.position.x - s.swingState.strikeTarget.x;
        const dz = t.mesh.position.z - s.swingState.strikeTarget.z;
        if (Math.hypot(dx, dz) > 0.5) s.swingState.yaw = Math.atan2(-dx, -dz);
        s.poseStrikeTimer = isFinisher ? 0.48 : 0.36;

        const beatNames: HeroAttackStyle[] = ["jab", "hook", "kick", "slam"];
        s.attackStyle = isFinisher
          ? "finisher"
          : isParryCounter
            ? "parry"
            : beatNames[s.comboCount % beatNames.length];
      }

      // Apply heavy AAA physical knockback & Hit-Stop impact freeze!
      if (t.isVillain) {
        const kx = t.mesh.position.x - s.swingState.pos.x;
        const kz = t.mesh.position.z - s.swingState.pos.z;
        const kLen = Math.hypot(kx, kz) || 1;
        const pushForce = isFinisher ? 18 : isParryCounter ? 13 : s.symbioteMode ? 9.5 : 6.8;
        t.knockVel.set((kx / kLen) * pushForce, 0, (kz / kLen) * pushForce);
        t.hurtTimer = isFinisher ? 0.38 : 0.26;
      }

      t.hitCount = Math.min(t.maxHits, t.hitCount + damage);
      s.comboCount += isFinisher ? 3 : isParryCounter ? 2 : 1;
      s.focusPct = isFinisher ? 0 : Math.min(100, s.focusPct + (isParryCounter ? 40 : s.symbioteMode ? 32 : 25));
      if (isParryCounter) {
        s.heroHpPct = Math.min(100, s.heroHpPct + 16);
        t.stunTimer = 2.6;
        t.parryWindow = 0;
        s.slowMoTimer = 0.52;
        s.hitStopTimer = 0.085;
        s.combatFlash = "parry";
        s.combatFlashTimer = 0.32;
      } else if (isFinisher) {
        s.slowMoTimer = 0.42;
        s.hitStopTimer = 0.11;
        s.combatFlash = "finisher";
        s.combatFlashTimer = 0.38;
      } else {
        s.hitStopTimer = 0.048;
        s.combatFlash = s.symbioteMode ? "symbiote" : "none";
        s.combatFlashTimer = s.symbioteMode ? 0.22 : 0;
      }
      s.shakeTimer = isFinisher ? 0.34 : isParryCounter ? 0.22 : 0.15;

      const dmgVal = (isFinisher ? 420 : isParryCounter ? 280 : 120 * symbioteBoost) + s.comboCount * 14;
      const moveLabel = isFinisher
        ? `ULTIMATE FINISHER · -${dmgVal}`
        : isParryCounter
          ? `PARRY COUNTER! · -${dmgVal}`
          : s.attackStyle === "kick"
            ? `AIR KICK! · -${dmgVal}`
            : s.attackStyle === "slam"
              ? `SYMBIOTE SLAM! · -${dmgVal}`
              : `${s.symbioteMode ? "VENOM " : ""}STRIKE · -${dmgVal}`;
      s.popups.push({
        id: s.nextPopupId++,
        text: moveLabel,
        tone: isFinisher ? "gold" : isParryCounter ? "emerald" : s.symbioteMode ? "purple" : "cyan",
        worldPos: new THREE.Vector3(
          t.mesh.position.x + (Math.random() - 0.5) * 1.4,
          t.mesh.position.y + (t.stage === 7 ? 3.8 : 2.5),
          t.mesh.position.z
        ),
        life: 0.95,
        maxLife: 0.95,
      });
      if (s.popups.length > 6) s.popups.shift();

      if (t.hitCount >= t.maxHits) {
        t.active = false;
        t.mesh.visible = false;
        spawnBurst(
          t.mesh.position,
          isFinisher ? 0xf59e0b : s.symbioteMode ? 0xa855f7 : t.stage === 7 ? 0x10b981 : 0xf43f5e,
          isFinisher ? 1.55 : 1.05
        );
        triggerShockwave(t.mesh.position, isFinisher ? 0xf59e0b : s.symbioteMode ? 0xa855f7 : 0x38bdf8);
      } else {
        spawnBurst(t.mesh.position, isParryCounter ? 0x10b981 : s.symbioteMode ? 0xc084fc : 0xfbbf24, 0.8);
        triggerShockwave(t.mesh.position, s.symbioteMode ? 0xa855f7 : 0xfbbf24);
        if (t.rig) {
          t.rig.torso.rotation.x = -0.45;
          setTimeout(() => {
            if (t.active && t.rig) t.rig.torso.rotation.x = 0;
          }, 160);
        }
      }

      const stageTargets = targetEntities.filter((x) => x.stage === t.stage);
      const isSingleBoss = t.stage === 2 || t.stage === 3 || t.stage === 4 || t.stage === 7;
      const clearedInStage = isSingleBoss ? t.hitCount : stageTargets.filter((x) => !x.active).length;
      const stageTotal = isSingleBoss ? t.maxHits : stageTargets.length;
      const stageCompleted = stageTargets.every((x) => !x.active);

      const bossHpPct = isSingleBoss
        ? Math.max(0, Math.round(((t.maxHits - t.hitCount) / t.maxHits) * 100))
        : targetEntities[venomIdx]
          ? Math.max(
              0,
              Math.round(
                ((targetEntities[venomIdx].maxHits - targetEntities[venomIdx].hitCount) /
                  targetEntities[venomIdx].maxHits) *
                  100
              )
            )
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
        if (target) applyDamage(target, 4, true, false, true);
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
      if (target && target.closest("header, button, a, input, textarea, [data-hud-interactive]")) return;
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
      composer.setSize(window.innerWidth, window.innerHeight);
      gtaoPass.setSize(window.innerWidth, window.innerHeight);
      bloomPass.resolution.set(window.innerWidth, window.innerHeight);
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

      if (s.hitStopTimer > 0) s.hitStopTimer = Math.max(0, s.hitStopTimer - rawDt);
      if (s.slowMoTimer > 0) s.slowMoTimer = Math.max(0, s.slowMoTimer - rawDt);
      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - rawDt);
      if (s.poseStrikeTimer > 0) s.poseStrikeTimer = Math.max(0, s.poseStrikeTimer - rawDt);
      if (s.combatFlashTimer > 0) {
        s.combatFlashTimer = Math.max(0, s.combatFlashTimer - rawDt);
        if (s.combatFlashTimer === 0) s.combatFlash = "none";
      }

      for (let i = s.popups.length - 1; i >= 0; i--) {
        const p = s.popups[i];
        p.life -= rawDt;
        p.worldPos.y += rawDt * 2.2;
        if (p.life <= 0) s.popups.splice(i, 1);
      }

      const timeScale = s.slowMoTimer > 0 ? 0.28 : 1.0;
      const dt = s.hitStopTimer > 0 ? 0.0001 : rawDt * timeScale;

      if (s.theme !== lastAppliedTheme) applyLightingPreset(s.theme);
      if (s.symbioteMode !== s.prevSymbioteMode) {
        s.prevSymbioteMode = s.symbioteMode;
        heroRig.setSymbioteMode(s.symbioteMode);
        trailMat.color.setHex(s.symbioteMode ? 0xa855f7 : 0x38bdf8);
      }

      if (skyUniforms["time"] && !reducedMotion) skyUniforms["time"].value = elapsed;
      if (!reducedMotion) water.material.uniforms["time"].value += dt * 0.6;
      s.mouseSmooth.lerp(s.mouseTarget, 0.08);

      if (s.pendingResetStage !== null) {
        const fromStage = s.pendingResetStage;
        s.pendingResetStage = null;
        for (const te of targetEntities) {
          if (te.stage >= fromStage) {
            te.active = true;
            te.hitCount = 0;
            te.parryWindow = 0;
            te.stunTimer = 0;
            te.hurtTimer = 0;
            te.knockVel.set(0, 0, 0);
            te.mesh.position.copy(te.basePos);
            te.mesh.scale.setScalar(te.baseScale);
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
        const dx = s.swingState.pos.x - te.mesh.position.x;
        const dz = s.swingState.pos.z - te.mesh.position.z;
        const distToHero = Math.hypot(dx, dz);
        te.mesh.rotation.y = Math.atan2(dx, dz);

        if (te.hurtTimer > 0) te.hurtTimer = Math.max(0, te.hurtTimer - dt);

        // Apply physical knockback impulse sliding clamped to bridge or street deck
        if (te.knockVel.lengthSq() > 0.04) {
          te.mesh.position.addScaledVector(te.knockVel, dt);
          te.knockVel.multiplyScalar(Math.pow(0.08, dt));
        }

        // Active Stalking AI: ground/bridge villains close distance smoothly until boxing range
        let isStalking = false;
        const hoverType = te.archetype === "goblin" || te.archetype === "electro";
        if (hoverType) {
          te.mesh.position.y = te.basePos.y + Math.sin(elapsed * 2.2 + te.id) * 1.8;
        } else if (
          te.stage === s.activeMissionIdx &&
          te.stunTimer <= 0 &&
          te.hurtTimer <= 0 &&
          distToHero > 5.8 &&
          distToHero < 42 &&
          Math.abs(s.swingState.pos.y - te.basePos.y) < 4.5
        ) {
          const chaseSpeed = te.stage === 7 ? 5.0 : 4.2;
          te.mesh.position.x += (dx / distToHero) * chaseSpeed * dt;
          te.mesh.position.z += (dz / distToHero) * chaseSpeed * dt;
          isStalking = true;
        }

        // Clamp arena movement onto bridge deck or expressway safely
        if (Math.abs(te.basePos.y - 7.02) < 0.5) {
          const bridgeCenterZ = te.stage === 1 ? -52 : te.stage === 4 ? -175 : -295;
          te.mesh.position.x = THREE.MathUtils.clamp(te.mesh.position.x, -19.5, 19.5);
          te.mesh.position.z = THREE.MathUtils.clamp(te.mesh.position.z, bridgeCenterZ - 5.6, bridgeCenterZ + 5.6);
        } else if (!hoverType) {
          te.mesh.position.x = THREE.MathUtils.clamp(te.mesh.position.x, -20.5, 20.5);
        }

        const stunned = te.stunTimer > 0;
        const parryWindup = te.parryWindow > 0;
        if (!reducedMotion) {
          animateVillainRig(rig, elapsed, te.id, stunned, dt, isStalking, te.hurtTimer > 0, parryWindup);
        }

        if (te.stage === s.activeMissionIdx) {
          if (stunned) {
            te.stunTimer = Math.max(0, te.stunTimer - dt);
            rig.telegraphRing.visible = false;
            rig.coreMat.emissiveIntensity = 0.4;
          } else {
            rig.coreMat.emissiveIntensity = 1.5;
            te.parryTimer -= dt;
            if (te.parryTimer <= 0 && te.parryWindow <= 0) {
              te.parryWindow = 1.35;
              te.parryTimer = te.stage === 7 ? 3.2 : 4.2;
            }
            if (te.parryWindow > 0) {
              te.parryWindow = Math.max(0, te.parryWindow - dt);
              anyParryWindow = true;
              rig.telegraphRing.visible = true;
              rig.telegraphRing.scale.setScalar(1 + Math.sin(elapsed * 22) * 0.22);
              rig.rightArm.rotation.x = -1.9;
              if (te.parryWindow === 0 && s.swingState.pos.distanceTo(te.mesh.position) < 12) {
                s.heroHpPct = Math.max(20, s.heroHpPct - (te.stage === 7 ? 12 : 9));
                s.comboCount = 0;
                s.shakeTimer = 0.22;
                s.combatFlash = "damage";
                s.combatFlashTimer = 0.3;
                s.popups.push({
                  id: s.nextPopupId++,
                  text: `HEAVY HIT · -${te.stage === 7 ? 12 : 9}%`,
                  tone: "rose",
                  worldPos: new THREE.Vector3(s.swingState.pos.x, s.swingState.pos.y + 2.4, s.swingState.pos.z),
                  life: 0.85,
                  maxLife: 0.85,
                });
              }
            } else {
              rig.telegraphRing.visible = false;
              const walk = Math.sin(elapsed * 4.5 + te.id);
              rig.rightArm.rotation.x = walk * 0.5;
              rig.leftArm.rotation.x = -walk * 0.5;
            }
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
                : hSpeed > 4
                  ? "sprint"
                  : "idle";
        animateHeroRig(heroRig, mode, elapsed, s.swingState.glideDeployed ? 1 : 0, dt, s.attackStyle);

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

        // Insomniac Over-The-Shoulder Duel Camera locking smoothly onto active Villain + Hero
        const lockedVillain = s.campaignActive
          ? targetEntities.find(
              (te) =>
                te.active &&
                te.isVillain &&
                te.stage === s.activeMissionIdx &&
                te.mesh.position.distanceTo(s.swingState.pos) < 22
            )
          : undefined;
        const inCloseDuel = Boolean(lockedVillain && !s.swingState.attached);
        const camBack = (inCloseDuel ? 5.2 : 6.6) + Math.min(hSpeed * 0.14, 7.0);
        const shoulderOffset = inCloseDuel ? 1.25 : 1.05;
        _v1.set(
          Math.sin(s.swingState.yaw) * camBack - Math.cos(s.swingState.yaw) * shoulderOffset,
          (inCloseDuel ? 2.75 : 3.4) + s.swingState.pitch * 2.5,
          Math.cos(s.swingState.yaw) * camBack + Math.sin(s.swingState.yaw) * shoulderOffset
        );
        _camDesired.copy(s.swingState.pos).add(_v1);
        _camDesired.y = Math.max(_camDesired.y, s.swingState.pos.y + 1.8, 3.0);
        if (s.shakeTimer > 0) {
          _camDesired.x += (Math.random() - 0.5) * 0.9;
          _camDesired.y += (Math.random() - 0.5) * 0.9;
        }
        if (s.snapCameraNextFrame || camera.position.distanceTo(_camDesired) > 55) {
          camera.position.copy(_camDesired);
          s.snapCameraNextFrame = false;
        } else {
          camera.position.lerp(_camDesired, 0.16);
        }

        _lookTarget
          .copy(s.swingState.pos)
          .add(_v2.set(-Math.sin(s.swingState.yaw) * 14, 2.2, -Math.cos(s.swingState.yaw) * 14));
        if (inCloseDuel && lockedVillain) {
          _v1.set(lockedVillain.mesh.position.x, lockedVillain.mesh.position.y + 2.2, lockedVillain.mesh.position.z);
          _lookTarget.lerp(_v1, 0.45);
        }
        camera.lookAt(_lookTarget);

        const targetFov = 58 + Math.min(hSpeed * 0.36, 18);
        if (Math.abs(camera.fov - targetFov) > 0.25) {
          camera.fov += (targetFov - camera.fov) * 0.1;
          camera.updateProjectionMatrix();
        }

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

      // Track Directional Shadow Frustum & GTA-6 Warm Streetlamp Arena Bounce Light
      sunLight.target.position.set(camera.position.x, 0, camera.position.z - 60);
      sunLight.position.copy(sunLight.target.position).addScaledVector(sunVec, 150);
      heroKeyLight.position.set(s.swingState.pos.x - 4, s.swingState.pos.y + 6, s.swingState.pos.z + 6);
      arenaBounceLight.position.set(
        s.swingState.pos.x + 6,
        Math.max(7.5, s.swingState.pos.y + 4.5),
        s.swingState.pos.z - 6
      );
      arenaBounceLight.intensity = s.freeRoam ? 7.5 : 4.2;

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
        cityHalo.rotation.z = elapsed * 0.4;
        cityAssets.updateDynamicTraffic(dt, elapsed, camera.position);
      }

      if (elapsed - lastTelemetryPush > 0.08) {
        lastTelemetryPush = elapsed;
        const missionTargets = s.campaignActive
          ? targetEntities.filter((t) => t.active && t.stage === s.activeMissionIdx)
          : [];

        const waypoints: ProjectedWaypoint[] = s.campaignActive
          ? missionTargets.map((mt) => {
              _v1.copy(mt.mesh.position);
              if (mt.isVillain) _v1.y += mt.stage === 7 ? 9.5 : 4.5;
              const distMeters = Math.round(camera.position.distanceTo(_v1) * 2.5);
              _v1.project(camera);
              const inFront = _v1.z < 1 && _v1.z > -1;
              const xPct = (_v1.x * 0.5 + 0.5) * 100;
              const yPct = (-_v1.y * 0.5 + 0.5) * 100;
              return {
                id: `m-${mt.stage}-${mt.id}`,
                sectionId: CITY_LANDMARKS[Math.min(mt.stage, CITY_LANDMARKS.length - 1)]?.sectionId || "spawn",
                title: mt.parryWindow > 0 ? `PARRY [R]! · ${mt.label}` : mt.label,
                subtitle: mt.isVillain ? "[F] Zip-Strike" : "Swing Through",
                trackKey: "01-spawn-intro",
                xp: mt.isVillain ? "VILLAIN" : "GATE",
                xPct,
                yPct,
                distMeters,
                visible: inFront && xPct >= 5 && xPct <= 95 && yPct >= 14 && yPct <= 84,
                color: mt.stage >= 6 ? "emerald" : mt.stage >= 3 ? "amber" : "cyan",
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

        const combatPopups: CombatPopup[] = s.popups
          .map((p) => {
            _v1.copy(p.worldPos).project(camera);
            if (_v1.z >= 1 || _v1.z <= -1) return null;
            return {
              id: p.id,
              text: p.text,
              tone: p.tone,
              xPct: (_v1.x * 0.5 + 0.5) * 100,
              yPct: (-_v1.y * 0.5 + 0.5) * 100,
              alpha: Math.min(1, p.life / (p.maxLife * 0.45)),
            };
          })
          .filter((x): x is CombatPopup => x !== null);

        s.onTelemetry?.({
          speedKmh: activeSpeedKmh,
          altitudeM: Math.round(s.swingState.pos.y * 3.0),
          yawDeg,
          swinging: s.swingState.attached,
          parryWindowActive: anyParryWindow,
          focusPct: s.focusPct,
          heroHpPct: s.heroHpPct,
          waypoints,
          combatPopups,
          combatFlash: s.combatFlash,
        });
      }

      composer.render();
    };

    animate();

    return () => {
      disposed = true;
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
      hdrCache.light?.dispose();
      hdrCache.dark?.dispose();
      flareTex.dispose();
      sunFlareMat.dispose();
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
      gtaoPass.dispose();
      bloomPass.dispose();
      smaaPass.dispose();
      composer.dispose();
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
