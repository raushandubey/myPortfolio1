import * as THREE from "three";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import type { CityGlbPack } from "./glbAssets";
import { createTacticalSuitPBR } from "./pbrMaterials";

export type HeroAttackStyle = "jab" | "hook" | "kick" | "slam" | "parry" | "finisher";

export interface ArticulatedHeroRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  wingLeft: THREE.Mesh;
  wingRight: THREE.Mesh;
  rightHandTip: THREE.Object3D;
  symbioteTendrils: THREE.Group[];
  setSymbioteMode: (enabled: boolean) => void;
  // Optional GLB Skinned Upgrade State
  fallbackGroup: THREE.Group;
  glbState?: {
    root: THREE.Object3D;
    mixer: THREE.AnimationMixer;
    actions: Record<string, THREE.AnimationAction>;
    currentClip: string;
    rightArmBone?: THREE.Object3D;
    leftArmBone?: THREE.Object3D;
    spineBone?: THREE.Object3D;
    rightLegBone?: THREE.Object3D;
    tendrils: THREE.Group[];
    eyeWhiteMat: THREE.MeshStandardMaterial;
    emblemMat: THREE.MeshStandardMaterial;
    armorMat: THREE.MeshPhysicalMaterial;
    jointMat: THREE.MeshPhysicalMaterial;
  };
}

export type VillainArchetype = "enforcer" | "electro" | "rhino" | "ock" | "goblin" | "kraven" | "venom";

export interface ArticulatedVillainRig {
  root: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  telegraphRing: THREE.Mesh;
  auraHalo?: THREE.Mesh;
  gliderWing?: THREE.Group;
  tentacles: THREE.Group[];
  coreMat: THREE.MeshStandardMaterial;
  fallbackGroup: THREE.Group;
  glbMixer?: THREE.AnimationMixer;
  glbActions?: {
    idle?: THREE.AnimationAction;
    run?: THREE.AnimationAction;
    current: "idle" | "run";
  };
  glbBones?: {
    spine?: THREE.Object3D;
    rightArm?: THREE.Object3D;
    leftArm?: THREE.Object3D;
  };
  glbTentacles?: THREE.Group[];
}

function findBone(root: THREE.Object3D, shortName: string): THREE.Object3D | undefined {
  return (
    root.getObjectByName(`mixamorig:${shortName}`) ||
    root.getObjectByName(`mixamorig${shortName}`) ||
    root.getObjectByName(shortName)
  );
}

function latheFromProfile(profile: [number, number][], radialSegments = 18): THREE.LatheGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

function create3DSpiderEmblem(scaleXZ: number, mat?: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.055 * scaleXZ, 1), mat);
  body.scale.set(0.7, 1.8, 0.35);
  g.add(body);

  const legGeo = new THREE.BoxGeometry(0.14 * scaleXZ, 0.015 * scaleXZ, 0.018 * scaleXZ);
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(legGeo, mat);
      const yOff = (1.5 - i) * 0.025 * scaleXZ;
      leg.position.set(side * 0.072 * scaleXZ, yOff, 0);
      leg.rotation.z = side * (i < 2 ? 0.52 - i * 0.14 : -0.45 - (i - 2) * 0.16);
      g.add(leg);
    }
  });
  return g;
}

function buildCurvedTendril(
  points: [number, number, number][],
  radius: number,
  mat: THREE.Material,
  clawMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const tubeGeo = new THREE.TubeGeometry(curve, 18, radius, 8, false);
  const mesh = new THREE.Mesh(tubeGeo, mat);
  mesh.castShadow = true;
  g.add(mesh);

  if (clawMat) {
    const end = points[points.length - 1];
    const tip = new THREE.Mesh(new THREE.ConeGeometry(radius * 1.35, radius * 4.5, 6), clawMat);
    tip.position.set(end[0], end[1], end[2]);
    tip.rotation.x = Math.PI * 0.45;
    g.add(tip);
  }
  return g;
}

/**
 * Builds instant procedural Spider-Man fallback rig while Xbot.glb loads asynchronously (<100ms local).
 */
export function createSpiderHeroRig(): ArticulatedHeroRig {
  const root = new THREE.Group();
  const fallbackGroup = new THREE.Group();
  root.add(fallbackGroup);

  const hips = new THREE.Group();
  hips.position.y = 0.98;
  fallbackGroup.add(hips);

  const classicPBR = createTacticalSuitPBR("classic");
  const symbiotePBR = createTacticalSuitPBR("symbiote");
  classicPBR.map.repeat.set(3, 3);
  classicPBR.normalMap.repeat.set(5, 5);
  symbiotePBR.map.repeat.set(3, 3);
  symbiotePBR.normalMap.repeat.set(5, 5);

  const mainSuitMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: classicPBR.map,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    metalness: 0.06,
    roughness: 0.58,
    sheen: 0.85,
    sheenRoughness: 0.46,
    sheenColor: new THREE.Color(0xfca5a5),
    clearcoat: 0.08,
  });

  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: 0x172554,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    metalness: 0.08,
    roughness: 0.62,
    sheen: 0.72,
    sheenRoughness: 0.52,
  });

  const emblemMat = new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.35, metalness: 0.45 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.55,
    roughness: 0.14,
  });
  const eyeRimMat = new THREE.MeshStandardMaterial({ color: 0x06070b, roughness: 0.35 });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.2,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const symTendrilMat = new THREE.MeshPhysicalMaterial({
    color: 0x050508,
    normalMap: symbiotePBR.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    clearcoat: 0.92,
    roughness: 0.16,
  });

  const pelvis = new THREE.Mesh(
    latheFromProfile([
      [0.01, -0.14],
      [0.145, -0.09],
      [0.185, 0.02],
      [0.165, 0.12],
    ]),
    secondaryMat
  );
  pelvis.scale.set(1.12, 1, 0.72);
  hips.add(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const torsoMesh = new THREE.Mesh(
    latheFromProfile([
      [0.162, 0.0],
      [0.172, 0.18],
      [0.215, 0.34],
      [0.278, 0.52],
      [0.255, 0.64],
      [0.115, 0.72],
      [0.088, 0.84],
    ]),
    mainSuitMat
  );
  torsoMesh.scale.set(1.12, 1, 0.68);
  torsoMesh.castShadow = true;
  torso.add(torsoMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.78, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(
    latheFromProfile([
      [0.01, -0.01],
      [0.095, 0.03],
      [0.135, 0.11],
      [0.155, 0.21],
      [0.145, 0.29],
      [0.09, 0.35],
      [0.0, 0.37],
    ]),
    mainSuitMat
  );
  cranium.scale.set(0.86, 1.0, 1.04);
  head.add(cranium);

  const armGeo = latheFromProfile([
    [0.048, -0.74],
    [0.058, -0.64],
    [0.072, -0.44],
    [0.084, -0.16],
    [0.105, -0.01],
    [0.02, 0.06],
  ]);
  const makeArm = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(armGeo, mainSuitMat));
    return g;
  };
  const leftArm = makeArm();
  leftArm.position.set(-0.285, 0.57, 0);
  const rightArm = makeArm();
  rightArm.position.set(0.285, 0.57, 0);
  const rightHandTip = new THREE.Object3D();
  rightHandTip.position.set(0, -0.72, 0);
  rightArm.add(rightHandTip);
  torso.add(leftArm, rightArm);

  const legGeo = latheFromProfile([
    [0.056, -0.92],
    [0.082, -0.68],
    [0.105, -0.22],
    [0.118, -0.04],
  ]);
  const makeLeg = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(legGeo, secondaryMat));
    return g;
  };
  const leftLeg = makeLeg();
  leftLeg.position.set(-0.115, 0.01, 0);
  const rightLeg = makeLeg();
  rightLeg.position.set(0.115, 0.01, 0);
  hips.add(leftLeg, rightLeg);

  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([0, 0.54, 0.08, 1.38, 0.36, -0.35, 0.22, -0.22, 0.25]), 3)
  );
  wingGeo.computeVertexNormals();
  const wingRight = new THREE.Mesh(wingGeo, wingMat);
  wingRight.position.set(0.24, 0.1, 0);
  const wingLeft = new THREE.Mesh(wingGeo, wingMat);
  wingLeft.scale.x = -1;
  wingLeft.position.set(-0.24, 0.1, 0);
  torso.add(wingLeft, wingRight);

  const symbioteTendrils: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    const upper = i >= 2 ? 1 : 0;
    const tg = buildCurvedTendril(
      [
        [0, 0, 0],
        [dir * 0.16, 0.28 + upper * 0.16, 0.18],
        [dir * 0.42, 0.62 + upper * 0.26, 0.3],
        [dir * 0.3, 0.98 + upper * 0.2, 0.1],
      ],
      0.026,
      symTendrilMat
    );
    tg.position.set(dir * (0.12 + upper * 0.08), 0.48 + upper * 0.1, 0.16);
    tg.visible = false;
    torso.add(tg);
    symbioteTendrils.push(tg);
  }

  root.scale.setScalar(1.42);

  const rig: ArticulatedHeroRig = {
    root,
    hips,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    wingLeft,
    wingRight,
    rightHandTip,
    symbioteTendrils,
    fallbackGroup,
    setSymbioteMode: (enabled: boolean) => {
      mainSuitMat.map = enabled ? symbiotePBR.map : classicPBR.map;
      mainSuitMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
      mainSuitMat.roughness = enabled ? 0.24 : 0.58;
      mainSuitMat.clearcoat = enabled ? 0.78 : 0.08;
      mainSuitMat.needsUpdate = true;

      secondaryMat.color.setHex(enabled ? 0x07080d : 0x172554);
      secondaryMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
      wingMat.emissive.setHex(enabled ? 0xa855f7 : 0x38bdf8);

      symbioteTendrils.forEach((t) => {
        t.visible = enabled;
      });

      if (rig.glbState) {
        const gs = rig.glbState;
        gs.armorMat.map = enabled ? symbiotePBR.map : classicPBR.map;
        gs.armorMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
        gs.armorMat.roughness = enabled ? 0.22 : 0.46;
        gs.armorMat.clearcoat = enabled ? 0.92 : 0.18;
        gs.armorMat.sheen = enabled ? 0.25 : 0.85;
        gs.armorMat.needsUpdate = true;

        gs.jointMat.color.setHex(enabled ? 0x05060a : 0x172554);
        gs.jointMat.roughness = enabled ? 0.24 : 0.62;
        gs.jointMat.needsUpdate = true;

        gs.emblemMat.color.setHex(enabled ? 0xf8fafc : 0x05070c);
        gs.emblemMat.emissive.setHex(enabled ? 0xdbeafe : 0x000000);
        gs.emblemMat.emissiveIntensity = enabled ? 0.4 : 0;

        gs.eyeWhiteMat.emissive.setHex(enabled ? 0xf8fafc : 0xe2e8f0);
        gs.tendrils.forEach((t) => {
          t.visible = enabled;
        });
      }
    },
  };

  void eyeRimMat;
  void emblemMat;

  return rig;
}

/**
 * Seamlessly swaps procedural fallback Hero onto the full-body rigged Xbot.glb human skeleton + mocap mixer.
 */
export function attachRealHeroGlb(rig: ArticulatedHeroRig, pack: CityGlbPack): void {
  if (rig.glbState) return;

  const model = SkeletonUtils.clone(pack.xbot.scene);
  model.rotation.y = Math.PI; // Align +Z character nose to -Z travel vector!

  const classicPBR = createTacticalSuitPBR("classic");
  classicPBR.map.repeat.set(3, 3);
  classicPBR.normalMap.repeat.set(5, 5);

  const armorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: classicPBR.map,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    metalness: 0.1,
    roughness: 0.46,
    sheen: 0.85,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0xf87171),
    clearcoat: 0.18,
  });

  const jointMat = new THREE.MeshPhysicalMaterial({
    color: 0x172554,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    metalness: 0.08,
    roughness: 0.62,
    sheen: 0.72,
  });

  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.65,
    roughness: 0.12,
  });
  const eyeRimMat = new THREE.MeshStandardMaterial({ color: 0x05060a, roughness: 0.25 });
  const emblemMat = new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.35, metalness: 0.4 });
  const symTendrilMat = new THREE.MeshPhysicalMaterial({ color: 0x050508, clearcoat: 0.95, roughness: 0.12 });

  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      const matName = (mesh.material as THREE.Material)?.name || "";
      mesh.material = matName.includes("Joints") ? jointMat : armorMat;
    }
  });

  // Attach Spider-Man Glowing Lenses onto real Xbot Eye Bones (Xbot armature units = cm -> 100 scale factor!)
  const lEye = findBone(model, "LeftEye");
  const rEye = findBone(model, "RightEye");
  [
    [lEye, 1],
    [rEye, -1],
  ].forEach(([bone, dir]) => {
    if (!bone || typeof dir !== "number") return;
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 2.0), eyeRimMat);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 2.2), eyeWhiteMat);
    lens.position.z = 0.35;
    g.add(frame, lens);
    g.position.set(dir * 0.4, 0.2, 2.2);
    g.rotation.z = dir * -0.26;
    g.rotation.y = dir * 0.22;
    (bone as THREE.Object3D).add(g);
  });

  // Attach 3D Spider Emblems + Symbiote Back Tendrils directly onto real Upper Spine Bone
  const spine2 = findBone(model, "Spine2");
  const tendrils: THREE.Group[] = [];
  if (spine2) {
    const frontEmblem = create3DSpiderEmblem(125, emblemMat);
    frontEmblem.position.set(0, 7.5, 13.8);
    const backEmblem = create3DSpiderEmblem(145, emblemMat);
    backEmblem.position.set(0, 7.2, -13.2);
    spine2.add(frontEmblem, backEmblem);

    for (let i = 0; i < 4; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const upper = i >= 2 ? 1 : 0;
      const tg = buildCurvedTendril(
        [
          [0, 0, 0],
          [dir * 16, 28 + upper * 15, -18],
          [dir * 42, 62 + upper * 24, -28],
          [dir * 28, 96 + upper * 18, -10],
        ],
        2.5,
        symTendrilMat
      );
      tg.position.set(dir * (10 + upper * 7), 8 + upper * 6, -12);
      tg.visible = false;
      spine2.add(tg);
      tendrils.push(tg);
    }
  }

  // Anchor Silk Web Shoot Point straight onto real Right Hand Wrist Bone!
  const rightHandBone = findBone(model, "RightHand");
  if (rightHandBone) {
    rig.rightHandTip.parent?.remove(rig.rightHandTip);
    rig.rightHandTip.position.set(0, 4, 2);
    rightHandBone.add(rig.rightHandTip);
  }

  const rightArmBone = findBone(model, "RightArm");
  const leftArmBone = findBone(model, "LeftArm");
  const spineBone = findBone(model, "Spine");
  const rightLegBone = findBone(model, "RightUpLeg");

  const mixer = new THREE.AnimationMixer(model);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const clip of pack.xbot.animations) {
    actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
  }
  const initialAction = actions["idle"];
  if (initialAction) {
    initialAction.play();
  }

  rig.fallbackGroup.visible = false;
  rig.root.add(model);

  rig.glbState = {
    root: model,
    mixer,
    actions,
    currentClip: "idle",
    rightArmBone,
    leftArmBone,
    spineBone,
    rightLegBone,
    tendrils,
    eyeWhiteMat,
    emblemMat,
    armorMat,
    jointMat,
  };
}

/**
 * Updates motion-captured AnimationMixer & 4-beat AAA martial arts combat/swing/parry bone choreography.
 */
export function animateHeroRig(
  rig: ArticulatedHeroRig,
  mode: "swing" | "glide" | "strike" | "sprint" | "idle",
  phase: number,
  wingDeploy: number,
  dt = 0.016,
  attackStyle: HeroAttackStyle = "hook"
): void {
  const s = Math.sin(phase * 11);

  if (rig.glbState) {
    const gs = rig.glbState;
    const targetClip =
      mode === "sprint" || mode === "strike"
        ? "run"
        : mode === "swing" || mode === "glide"
          ? "sneak_pose"
          : "idle";

    if (targetClip !== gs.currentClip && gs.actions[targetClip]) {
      const prev = gs.actions[gs.currentClip];
      const next = gs.actions[targetClip];
      next.enabled = true;
      next.paused = false;
      next.reset().setEffectiveTimeScale(mode === "strike" ? 1.55 : 1.0).setEffectiveWeight(1).fadeIn(0.14).play();
      if (prev && prev !== next) prev.fadeOut(0.14);
      gs.currentClip = targetClip;
    }

    gs.mixer.update(dt);

    // Expressive Spider-Man 4-beat combat combos, guard stance & web-swing IK overlays
    if (mode === "swing" && gs.rightArmBone && gs.leftArmBone) {
      gs.rightArmBone.rotation.x -= 1.65;
      gs.leftArmBone.rotation.x += 0.45;
    } else if (mode === "glide" && gs.rightArmBone && gs.leftArmBone && gs.spineBone) {
      gs.spineBone.rotation.x += 0.55;
      gs.rightArmBone.rotation.z -= 0.7;
      gs.leftArmBone.rotation.z += 0.7;
    } else if (mode === "strike" && gs.rightArmBone && gs.leftArmBone && gs.spineBone) {
      if (attackStyle === "jab") {
        gs.leftArmBone.rotation.x -= 1.55;
        gs.spineBone.rotation.y -= 0.45;
        gs.spineBone.rotation.x += 0.25;
      } else if (attackStyle === "kick" && gs.rightLegBone) {
        gs.rightLegBone.rotation.x -= 1.45;
        gs.rightLegBone.rotation.z -= 0.35;
        gs.spineBone.rotation.x -= 0.25;
        gs.leftArmBone.rotation.z -= 0.75;
        gs.rightArmBone.rotation.z += 0.75;
      } else if (attackStyle === "slam" || attackStyle === "finisher") {
        gs.rightArmBone.rotation.x -= 1.85;
        gs.leftArmBone.rotation.x -= 1.85;
        gs.spineBone.rotation.x += 0.48;
      } else if (attackStyle === "parry") {
        gs.rightArmBone.rotation.x -= 1.15;
        gs.leftArmBone.rotation.x -= 1.15;
        gs.rightArmBone.rotation.z -= 0.55;
        gs.leftArmBone.rotation.z += 0.55;
      } else {
        gs.rightArmBone.rotation.x -= 1.5;
        gs.rightArmBone.rotation.z += 0.35;
        gs.spineBone.rotation.y += 0.52;
        gs.spineBone.rotation.x += 0.28;
      }
    } else if (mode === "idle" && gs.rightArmBone && gs.leftArmBone && gs.spineBone) {
      // Athletic ready fighting guard (elbows tucked forward instead of stiff standing)
      gs.spineBone.rotation.x += 0.12;
      gs.rightArmBone.rotation.x -= 0.55;
      gs.leftArmBone.rotation.x -= 0.48;
      gs.rightArmBone.rotation.z += 0.16;
      gs.leftArmBone.rotation.z -= 0.16;
    }

    gs.tendrils.forEach((t, idx) => {
      if (!t.visible) return;
      t.rotation.x = 0.16 + Math.sin(phase * 7 + idx) * 0.22;
      t.rotation.z = Math.cos(phase * 6 + idx) * 0.18;
    });
    return;
  }

  // Fallback Pose during initial <100ms GLB load
  const wingScale = Math.max(0.05, wingDeploy);
  rig.wingRight.scale.set(wingScale, wingScale, 1);
  rig.wingLeft.scale.set(-wingScale, wingScale, 1);
  rig.wingRight.visible = wingDeploy > 0.08;
  rig.wingLeft.visible = wingDeploy > 0.08;

  if (mode === "swing") {
    rig.hips.rotation.x = 0.45;
    rig.torso.rotation.set(0.25, 0, 0);
    rig.rightArm.rotation.set(-2.65, 0, -0.14);
    rig.leftArm.rotation.set(0.85, 0, 0.45);
  } else if (mode === "glide") {
    rig.hips.rotation.x = 1.18;
    rig.torso.rotation.set(0.22, 0, 0);
  } else if (mode === "sprint") {
    rig.hips.rotation.x = 0.22;
    rig.rightArm.rotation.set(s * 0.95, 0, 0.16);
    rig.leftArm.rotation.set(-s * 0.95, 0, -0.16);
    rig.rightLeg.rotation.set(-s * 0.95, 0, 0);
    rig.leftLeg.rotation.set(s * 0.95, 0, 0);
  } else {
    rig.hips.rotation.x = 0.04;
    rig.torso.rotation.set(0.06, 0, 0);
    rig.rightArm.rotation.set(0.12 + Math.sin(phase * 2) * 0.05, 0, 0.18);
    rig.leftArm.rotation.set(0.12 - Math.sin(phase * 2) * 0.05, 0, -0.18);
  }
}

/**
 * Builds Villain & Boss rigs cleanly with immediate procedural fallback + async upgrade to real Skinned GLBs!
 */
export function createVillainRig(archetype: VillainArchetype): ArticulatedVillainRig {
  const root = new THREE.Group();
  const fallbackGroup = new THREE.Group();
  root.add(fallbackGroup);

  const tentacles: THREE.Group[] = [];
  const isVenom = archetype === "venom";

  const scale =
    isVenom
      ? 2.65
      : archetype === "rhino"
        ? 2.2
        : archetype === "ock" || archetype === "electro" || archetype === "goblin"
          ? 1.9
          : archetype === "kraven"
            ? 1.85
            : 1.5;

  const glowColor =
    isVenom
      ? 0xa855f7
      : archetype === "electro"
        ? 0x38bdf8
        : archetype === "rhino"
          ? 0xf59e0b
          : archetype === "ock"
            ? 0x22c55e
            : archetype === "goblin"
              ? 0xf97316
              : archetype === "kraven"
                ? 0xef4444
                : 0xf43f5e;

  const armorMat = new THREE.MeshPhysicalMaterial({
    color: isVenom ? 0x07070c : 0x1e293b,
    metalness: 0.5,
    roughness: 0.35,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const torso = new THREE.Group();
  torso.position.y = 1.02;
  fallbackGroup.add(torso);

  const torsoMesh = new THREE.Mesh(
    latheFromProfile([
      [0.01, -0.05],
      [0.2, 0.25],
      [0.32, 0.58],
      [0.14, 0.86],
    ]),
    armorMat
  );
  torso.add(torsoMesh);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.38, 0.68, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.38, 0.68, 0);
  torso.add(leftArm, rightArm);

  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  fallbackGroup.add(leftLeg, rightLeg);

  let gliderWing: THREE.Group | undefined;
  if (archetype === "goblin") {
    gliderWing = new THREE.Group();
    const wingBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.18, 0.7), armorMat);
    const thrusterL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), coreMat);
    thrusterL.position.set(-1.1, 0, -0.25);
    const thrusterR = thrusterL.clone();
    thrusterR.position.set(1.1, 0, -0.25);
    gliderWing.add(wingBody, thrusterL, thrusterR);
    root.add(gliderWing);
  }

  const telegraphRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.085, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.95 })
  );
  telegraphRing.position.set(0, 1.35, 0);
  telegraphRing.visible = false;
  root.add(telegraphRing);

  let auraHalo: THREE.Mesh | undefined;
  if (archetype === "electro" || isVenom) {
    auraHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.055, 12, 48),
      new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 0.42,
      })
    );
    auraHalo.position.set(0, 1.25, 0);
    root.add(auraHalo);
  }

  root.scale.setScalar(scale);

  return {
    root,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    telegraphRing,
    auraHalo,
    gliderWing,
    tentacles,
    coreMat,
    fallbackGroup,
  };
}

/**
 * Upgrades Villain Bosses & Enforcers onto SkeletonUtils-cloned Xbot (Venom) & Soldier.glb tactical rigs!
 */
export function attachRealVillainGlb(
  rig: ArticulatedVillainRig,
  archetype: VillainArchetype,
  pack: CityGlbPack
): void {
  if (rig.glbMixer) return;

  const isVenom = archetype === "venom";
  const srcGltf = isVenom ? pack.xbot : pack.soldier;
  const model = SkeletonUtils.clone(srcGltf.scene);
  if (!isVenom) {
    // Soldier.glb natively faces -Z -> rotate PI to align +Z facing toward Hero
    model.rotation.y = Math.PI;
  }

  if (isVenom) {
    const venomPBR = createTacticalSuitPBR("venom");
    venomPBR.map.repeat.set(3, 3);
    venomPBR.normalMap.repeat.set(4, 4);
    const symMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: venomPBR.map,
      normalMap: venomPBR.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      metalness: 0.2,
      roughness: 0.16,
      clearcoat: 0.94,
      clearcoatRoughness: 0.08,
    });
    model.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.frustumCulled = false;
        m.material = symMat;
      }
    });

    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 0.7 });
    const lEye = findBone(model, "LeftEye");
    const rEye = findBone(model, "RightEye");
    [
      [lEye, 1],
      [rEye, -1],
    ].forEach(([bone, dir]) => {
      if (!bone || typeof dir !== "number") return;
      const lens = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 2.4), eyeMat);
      lens.position.set(dir * 0.5, 0.5, 2.2);
      lens.rotation.z = dir * -0.45;
      lens.rotation.y = dir * 0.25;
      (bone as THREE.Object3D).add(lens);
    });

    const headBone = findBone(model, "Head");
    if (headBone) {
      const mawMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.25 });
      const gum = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.2, 6.5), mawMat);
      gum.position.set(0, 1.6, 8.8);
      headBone.add(gum);
      const fangGeo = new THREE.ConeGeometry(0.9, 3.2, 5);
      for (let f = -3; f <= 3; f++) {
        const tf = new THREE.Mesh(fangGeo, eyeMat);
        tf.rotation.x = Math.PI;
        tf.position.set(f * 1.4, 2.8, 11.4);
        const bf = new THREE.Mesh(fangGeo, eyeMat);
        bf.position.set(f * 1.3, 0.2, 11.2);
        headBone.add(tf, bf);
      }
    }

    const spine2 = findBone(model, "Spine2");
    if (spine2) {
      const crestMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 0.35 });
      const crest = create3DSpiderEmblem(195, crestMat);
      crest.position.set(0, 7.5, 14.5);
      spine2.add(crest);

      const glbTendrils: THREE.Group[] = [];
      for (let i = 0; i < 6; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        const tier = Math.floor(i / 2);
        const tg = buildCurvedTendril(
          [
            [0, 0, 0],
            [dir * (38 + tier * 12), 45 + tier * 20, -28],
            [dir * (88 + tier * 18), 88 + tier * 22, 24],
            [dir * (105 + tier * 12), 55 + tier * 16, 78],
          ],
          5.2,
          symMat,
          rig.coreMat
        );
        tg.position.set(dir * 18, 8 + tier * 12, -16);
        spine2.add(tg);
        glbTendrils.push(tg);
      }
      rig.glbTentacles = glbTendrils;
    }
  } else {
    // Tactical Armored Soldier.glb Villains with distinct faction coloring & weapons/appendages!
    const tint =
      archetype === "rhino"
        ? 0x64748b
        : archetype === "electro"
          ? 0x1e3a8a
          : archetype === "ock"
            ? 0x14532d
            : archetype === "goblin"
              ? 0x581c87
              : archetype === "kraven"
                ? 0x7c2d12
                : 0x334155;

    model.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.frustumCulled = false;
      if (m.name.includes("visor")) {
        m.material = rig.coreMat;
      } else {
        const clonedMat = (m.material as THREE.MeshStandardMaterial).clone();
        clonedMat.color.lerp(new THREE.Color(tint), 0.55);
        m.material = clonedMat;
      }
    });

    if (archetype === "ock") {
      const spine2 = findBone(model, "Spine2");
      if (spine2) {
        const steelMat = new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.16 });
        const glbTendrils: THREE.Group[] = [];
        for (let i = 0; i < 4; i++) {
          const dir = i % 2 === 0 ? -1 : 1;
          const tier = Math.floor(i / 2);
          const tg = buildCurvedTendril(
            [
              [0, 0, 0],
              [dir * 38, 42 + tier * 22, 22],
              [dir * 86, 84 + tier * 24, -22],
              [dir * 102, 50 + tier * 16, -75],
            ],
            4.8,
            steelMat,
            rig.coreMat
          );
          tg.position.set(dir * 16, 10 + tier * 12, 14);
          spine2.add(tg);
          glbTendrils.push(tg);
        }
        rig.glbTentacles = glbTendrils;
      }
    } else if (archetype === "rhino") {
      const head = findBone(model, "Head");
      if (head) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(4.2, 24, 10), rig.coreMat);
        horn.rotation.x = Math.PI * 0.38;
        horn.position.set(0, 12, -16);
        head.add(horn);
      }
    }
  }

  const mixer = new THREE.AnimationMixer(model);
  const idleClip =
    srcGltf.animations.find((a) => a.name.toLowerCase() === "idle") || srcGltf.animations[0];
  const runClip =
    srcGltf.animations.find((a) => a.name.toLowerCase() === "run") ||
    srcGltf.animations.find((a) => a.name.toLowerCase() === "walk") ||
    idleClip;

  const idleAction = idleClip ? mixer.clipAction(idleClip) : undefined;
  const runAction = runClip ? mixer.clipAction(runClip) : undefined;
  const startClip = archetype === "enforcer" || archetype === "kraven" ? "run" : "idle";
  if (idleAction) {
    idleAction.enabled = true;
    idleAction.setEffectiveWeight(startClip === "idle" ? 1 : 0).setEffectiveTimeScale(isVenom ? 0.92 : 0.85).play();
  }
  if (runAction && runAction !== idleAction) {
    runAction.enabled = true;
    runAction.setEffectiveWeight(startClip === "run" ? 1 : 0).setEffectiveTimeScale(0.9).play();
  }
  mixer.update(0.05);

  rig.fallbackGroup.visible = false;
  rig.root.add(model);
  rig.glbMixer = mixer;
  rig.glbActions = {
    idle: idleAction,
    run: runAction,
    current: startClip,
  };
  rig.glbBones = {
    spine: findBone(model, "Spine"),
    rightArm: findBone(model, "RightArm"),
    leftArm: findBone(model, "LeftArm"),
  };
}

/**
 * Animates rigged Villain GLBs: switches smoothly between Run/Idle stalking, combat guard, impact stagger & Parry!
 */
export function animateVillainRig(
  rig: ArticulatedVillainRig,
  elapsed: number,
  phaseOffset: number,
  stunned: boolean,
  dt = 0.016,
  isMoving = false,
  isHurting = false,
  isParryWindup = false
): void {
  if (rig.glbActions) {
    const desired: "idle" | "run" = stunned || !isMoving ? "idle" : "run";
    if (desired !== rig.glbActions.current) {
      const next = rig.glbActions[desired];
      const prev = rig.glbActions[rig.glbActions.current];
      if (next) {
        next.enabled = true;
        next.paused = false;
        next.reset().setEffectiveTimeScale(desired === "run" ? 0.92 : 0.85).setEffectiveWeight(1).fadeIn(0.18).play();
        if (prev && prev !== next) prev.fadeOut(0.18);
        rig.glbActions.current = desired;
      }
    }
  }
  if (rig.glbMixer) {
    rig.glbMixer.update(stunned ? dt * 0.25 : dt);
  }
  if (rig.glbBones) {
    const breathe = Math.sin(elapsed * 3.2 + phaseOffset) * 0.08;
    if (isHurting && rig.glbBones.spine) {
      rig.glbBones.spine.rotation.x -= 0.48;
    } else if (stunned && rig.glbBones.spine) {
      rig.glbBones.spine.rotation.x += 0.35;
    } else if (rig.glbBones.spine) {
      rig.glbBones.spine.rotation.x += 0.14; // Menacing forward brawler crouch!
    }
    if (rig.glbBones.rightArm && rig.glbBones.leftArm) {
      if (isParryWindup) {
        rig.glbBones.rightArm.rotation.x -= 1.65;
        rig.glbBones.leftArm.rotation.x -= 1.45;
      } else if (!isMoving) {
        // Active fighting guard pose — raised brawler arms & fists forward
        rig.glbBones.rightArm.rotation.x -= 0.85 + breathe;
        rig.glbBones.leftArm.rotation.x -= 0.72 - breathe;
        rig.glbBones.rightArm.rotation.z += 0.28;
        rig.glbBones.leftArm.rotation.z -= 0.28;
      }
    }
  }
  const speed = stunned ? 1.5 : 4.6;
  const tendrils = rig.glbTentacles || rig.tentacles;
  tendrils.forEach((t, idx) => {
    const dir = idx % 2 === 0 ? -1 : 1;
    t.rotation.z = dir * Math.sin(elapsed * speed + idx * 1.1 + phaseOffset) * 0.25;
    t.rotation.x = Math.cos(elapsed * speed * 0.8 + idx) * 0.22;
  });
  if (rig.auraHalo) {
    rig.auraHalo.rotation.y = elapsed * (stunned ? 0.3 : 1.9);
    rig.auraHalo.rotation.x = Math.PI / 3 + Math.sin(elapsed * 2) * 0.35;
  }
  if (rig.gliderWing) {
    rig.gliderWing.rotation.z = Math.sin(elapsed * 2.4 + phaseOffset) * 0.14;
  }
}
