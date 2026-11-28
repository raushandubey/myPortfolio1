import * as THREE from "three";
import { createTacticalSuitPBR } from "./pbrMaterials";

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
}

function buildCurvedTendril(
  points: [number, number, number][],
  rStart: number,
  mat: THREE.Material,
  clawMat?: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(vecs);
  const tubeGeo = new THREE.TubeGeometry(curve, 16, rStart, 8, false);
  const mesh = new THREE.Mesh(tubeGeo, mat);
  mesh.castShadow = true;
  group.add(mesh);

  if (clawMat) {
    const tip = vecs[vecs.length - 1];
    const claw = new THREE.Mesh(new THREE.OctahedronGeometry(rStart * 1.9, 0), clawMat);
    claw.position.copy(tip);
    group.add(claw);
  }
  return group;
}

/**
 * Builds an anatomical sculpted Spider-Man 3D rig with PBR hex-weave + capsule muscles + Symbiote swap.
 */
export function createSpiderHeroRig(): ArticulatedHeroRig {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 1.05;
  root.add(hips);

  const classicPBR = createTacticalSuitPBR("classic");
  const symbiotePBR = createTacticalSuitPBR("symbiote");

  const mainSuitMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: classicPBR.map,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    metalness: 0.18,
    roughness: 0.32,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a8a,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    metalness: 0.22,
    roughness: 0.36,
    clearcoat: 0.45,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.65,
    roughness: 0.12,
  });
  const eyeRimMat = new THREE.MeshStandardMaterial({ color: 0x050508, roughness: 0.2 });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });
  const symTendrilMat = new THREE.MeshPhysicalMaterial({
    color: 0x050508,
    normalMap: symbiotePBR.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    clearcoat: 1.0,
    roughness: 0.12,
  });

  // Sculpted Athletic Pelvis & V-Tapered Pectoral/Abdomen Capsules
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.12, 6, 12), secondaryMat);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.castShadow = true;
  hips.add(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 0.1;
  hips.add(torso);

  const abdomen = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.26, 6, 12), mainSuitMat);
  abdomen.scale.set(1.05, 1, 0.72);
  abdomen.position.y = 0.22;
  abdomen.castShadow = true;

  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.24, 8, 14), mainSuitMat);
  chest.rotation.z = Math.PI / 2;
  chest.scale.set(0.85, 1.05, 0.78);
  chest.position.y = 0.54;
  chest.castShadow = true;
  torso.add(abdomen, chest);

  // Muscular Shoulders
  const shoulderGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const shL = new THREE.Mesh(shoulderGeo, mainSuitMat);
  shL.position.set(-0.35, 0.61, 0);
  const shR = new THREE.Mesh(shoulderGeo, mainSuitMat);
  shR.position.set(0.35, 0.61, 0);
  torso.add(shL, shR);

  // Neck & Contoured Spider-Man Masked Head with Sharp Almond Eye Lenses
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.16, 10), mainSuitMat);
  neck.position.set(0, 0.74, 0);
  torso.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.82, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.195, 18, 14), mainSuitMat);
  cranium.scale.set(0.88, 1.08, 1.02);
  cranium.position.y = 0.15;
  cranium.castShadow = true;
  head.add(cranium);

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.08, 4, 8), eyeRimMat);
    frame.rotation.z = Math.PI / 2;
    const lens = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.068, 4, 8), eyeWhiteMat);
    lens.rotation.z = Math.PI / 2;
    lens.position.z = -0.014;
    eyeGroup.add(frame, lens);
    eyeGroup.position.set(side * 0.072, 0.17, -0.175);
    eyeGroup.rotation.z = side * 0.36;
    eyeGroup.rotation.y = side * -0.25;
    head.add(eyeGroup);
  });

  // Sculpted Muscular Capsule Arms + Gauntlet Web Shooters
  const makeArm = () => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.24, 6, 10), secondaryMat);
    upper.position.y = -0.2;
    upper.castShadow = true;
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 6, 10), mainSuitMat);
    fore.position.y = -0.56;
    fore.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.05, 10), eyeRimMat);
    cuff.position.y = -0.68;
    g.add(upper, fore, cuff);
    return g;
  };

  const leftArm = makeArm();
  leftArm.position.set(-0.37, 0.61, 0);
  const rightArm = makeArm();
  rightArm.position.set(0.37, 0.61, 0);
  const rightHandTip = new THREE.Object3D();
  rightHandTip.position.set(0, -0.78, 0);
  rightArm.add(rightHandTip);
  torso.add(leftArm, rightArm);

  // Muscular Capsule Legs
  const makeLeg = () => {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.28, 6, 10), secondaryMat);
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.3, 6, 10), mainSuitMat);
    calf.position.y = -0.68;
    calf.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.22), mainSuitMat);
    boot.position.set(0, -0.9, -0.04);
    g.add(thigh, calf, boot);
    return g;
  };

  const leftLeg = makeLeg();
  leftLeg.position.set(-0.15, -0.04, 0);
  const rightLeg = makeLeg();
  rightLeg.position.set(0.15, -0.04, 0);
  hips.add(leftLeg, rightLeg);

  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([0, 0.56, 0.08, 1.45, 0.4, -0.38, 0.22, -0.26, 0.28]), 3)
  );
  wingGeo.computeVertexNormals();
  const wingRight = new THREE.Mesh(wingGeo, wingMat);
  wingRight.position.set(0.24, 0.1, 0);
  const wingLeft = new THREE.Mesh(wingGeo, wingMat);
  wingLeft.scale.x = -1;
  wingLeft.position.set(-0.24, 0.1, 0);
  torso.add(wingLeft, wingRight);

  // Curved Symbiote Suit Back Tendrils
  const symbioteTendrils: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    const tg = buildCurvedTendril(
      [
        [0, 0, 0],
        [dir * 0.25, 0.45, 0.2],
        [dir * 0.55, 0.9, 0.05],
      ],
      0.045,
      symTendrilMat
    );
    tg.position.set((i - 1.5) * 0.14, 0.52, 0.18);
    tg.visible = false;
    torso.add(tg);
    symbioteTendrils.push(tg);
  }

  root.scale.setScalar(1.38);

  const setSymbioteMode = (enabled: boolean) => {
    mainSuitMat.map = enabled ? symbiotePBR.map : classicPBR.map;
    mainSuitMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
    mainSuitMat.roughness = enabled ? 0.14 : 0.32;
    mainSuitMat.clearcoat = enabled ? 1.0 : 0.65;
    mainSuitMat.needsUpdate = true;

    secondaryMat.color.setHex(enabled ? 0x09090f : 0x1e3a8a);
    secondaryMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
    secondaryMat.roughness = enabled ? 0.14 : 0.36;
    wingMat.emissive.setHex(enabled ? 0xa855f7 : 0x38bdf8);
    symbioteTendrils.forEach((t) => {
      t.visible = enabled;
    });
  };

  return {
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
    setSymbioteMode,
  };
}

/**
 * Updates procedural skeletal poses cleanly without GC.
 */
export function animateHeroRig(
  rig: ArticulatedHeroRig,
  mode: "swing" | "glide" | "strike" | "sprint" | "idle",
  phase: number,
  wingDeploy: number
): void {
  const s = Math.sin(phase * 11);
  const wingScale = Math.max(0.05, wingDeploy);
  rig.wingRight.scale.set(wingScale, wingScale, 1);
  rig.wingLeft.scale.set(-wingScale, wingScale, 1);
  rig.wingRight.visible = wingDeploy > 0.08;
  rig.wingLeft.visible = wingDeploy > 0.08;

  rig.symbioteTendrils.forEach((t, idx) => {
    if (!t.visible) return;
    t.rotation.x = 0.2 + Math.sin(phase * 7 + idx) * 0.25;
    t.rotation.z = Math.cos(phase * 6 + idx) * 0.22;
  });

  if (mode === "swing") {
    rig.hips.rotation.x = 0.45;
    rig.torso.rotation.set(0.25, 0, 0);
    rig.rightArm.rotation.set(-2.65, 0, -0.14);
    rig.leftArm.rotation.set(0.85, 0, 0.45);
    rig.rightLeg.rotation.set(-1.18, 0, -0.1);
    rig.leftLeg.rotation.set(-0.62, 0, 0.1);
    rig.head.rotation.x = -0.35;
  } else if (mode === "glide") {
    rig.hips.rotation.x = 1.18;
    rig.torso.rotation.set(0.22, 0, 0);
    rig.rightArm.rotation.set(-0.35, 0, -1.28);
    rig.leftArm.rotation.set(-0.35, 0, 1.28);
    rig.rightLeg.rotation.set(0.16 + s * 0.06, 0, -0.14);
    rig.leftLeg.rotation.set(0.16 - s * 0.06, 0, 0.14);
    rig.head.rotation.x = -0.7;
  } else if (mode === "strike") {
    rig.hips.rotation.x = 0.6;
    rig.torso.rotation.set(0.32, s * 0.7, 0);
    rig.rightArm.rotation.set(-2.15, 0, -0.32);
    rig.leftArm.rotation.set(0.95, 0, 0.55);
    rig.rightLeg.rotation.set(-1.35, 0, 0);
    rig.leftLeg.rotation.set(0.45, 0, 0);
    rig.head.rotation.x = -0.25;
  } else if (mode === "sprint") {
    rig.hips.rotation.x = 0.24;
    rig.torso.rotation.set(0.15, 0, 0);
    rig.rightArm.rotation.set(s * 0.95, 0, -0.18);
    rig.leftArm.rotation.set(-s * 0.95, 0, 0.18);
    rig.rightLeg.rotation.set(-s * 0.95, 0, 0);
    rig.leftLeg.rotation.set(s * 0.95, 0, 0);
    rig.head.rotation.x = -0.12;
  } else {
    rig.hips.rotation.x = 0.08;
    rig.torso.rotation.set(0.1, 0, 0);
    rig.rightArm.rotation.set(0.2 + Math.sin(phase * 2) * 0.06, 0, -0.22);
    rig.leftArm.rotation.set(0.2 - Math.sin(phase * 2) * 0.06, 0, 0.22);
    rig.rightLeg.rotation.set(-0.28, 0, -0.08);
    rig.leftLeg.rotation.set(0.16, 0, 0.08);
    rig.head.rotation.x = -0.05;
  }
}

/**
 * Builds sculpted Capsule/Tube PBR rigs for Venom (roaring fanged head + 6 sinuous tentacles),
 * Doc Octo-Arm (4 steel tube arms), Electro, Iron Rhino, Sky Goblin, Kraven & Enforcers.
 */
export function createVillainRig(archetype: VillainArchetype): ArticulatedVillainRig {
  const root = new THREE.Group();
  const tentacles: THREE.Group[] = [];
  const isVenom = archetype === "venom";

  const scale =
    isVenom
      ? 3.3
      : archetype === "rhino"
        ? 2.65
        : archetype === "ock" || archetype === "electro" || archetype === "goblin"
          ? 2.25
          : archetype === "kraven"
            ? 2.1
            : 1.58;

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

  const venomPBR = isVenom ? createTacticalSuitPBR("venom") : null;
  const armorMat = new THREE.MeshPhysicalMaterial({
    color: isVenom
      ? 0xffffff
      : archetype === "electro"
        ? 0x0f172a
        : archetype === "rhino"
          ? 0x475569
          : archetype === "ock"
            ? 0x113621
            : archetype === "goblin"
              ? 0x3b0764
              : archetype === "kraven"
                ? 0x5c2d16
                : 0x18181b,
    map: venomPBR?.map || null,
    normalMap: venomPBR?.normalMap || null,
    normalScale: isVenom ? new THREE.Vector2(1.1, 1.1) : new THREE.Vector2(0, 0),
    metalness: isVenom ? 0.25 : 0.78,
    roughness: isVenom ? 0.14 : 0.26,
    clearcoat: isVenom ? 1.0 : 0.7,
    clearcoatRoughness: 0.08,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  const torso = new THREE.Group();
  torso.position.y = 1.18;
  root.add(torso);

  // Muscular Sculpted Torso & Traps
  const chestRad = isVenom || archetype === "rhino" ? 0.42 : 0.28;
  const abd = new THREE.Mesh(new THREE.CapsuleGeometry(chestRad * 0.72, 0.34, 6, 12), armorMat);
  abd.position.y = 0.24;
  abd.castShadow = true;

  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(chestRad * 0.88, 0.42, 8, 14), armorMat);
  chest.rotation.z = Math.PI / 2;
  chest.scale.set(0.9, 1.0, 0.75);
  chest.position.y = 0.58;
  chest.castShadow = true;
  torso.add(abd, chest);

  const head = new THREE.Group();
  head.position.set(0, 1.02, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(isVenom ? 0.27 : 0.21, 16, 14), armorMat);
  skull.scale.set(0.95, 1.1, 1.12);
  head.add(skull);

  if (isVenom) {
    // Venom Curved White Eyes + Crimson Roaring Jaw + Sharp Fangs!
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 0.6 });
    [-1, 1].forEach((dir) => {
      const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 4, 8), eyeMat);
      eye.rotation.z = Math.PI / 2 + dir * -0.46;
      eye.rotation.y = dir * 0.25;
      eye.position.set(dir * 0.11, 0.1, 0.23);
      head.add(eye);
    });
    const mawMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.25 });
    const jaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.16, 4, 8), armorMat);
    jaw.rotation.z = Math.PI / 2;
    jaw.position.set(0, -0.14, 0.14);
    const gum = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.16), mawMat);
    gum.position.set(0, -0.09, 0.19);
    head.add(jaw, gum);

    const fangGeo = new THREE.ConeGeometry(0.022, 0.08, 6);
    for (let f = -3; f <= 3; f++) {
      const topF = new THREE.Mesh(fangGeo, eyeMat);
      topF.rotation.x = Math.PI;
      topF.position.set(f * 0.036, -0.05, 0.25);
      const botF = new THREE.Mesh(fangGeo, eyeMat);
      botF.position.set(f * 0.034, -0.13, 0.24);
      head.add(topF, botF);
    }
  } else {
    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 8), coreMat);
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, 0.04, 0.18);
    head.add(visor);
    if (archetype === "rhino") {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.5, 10), coreMat);
      horn.rotation.x = Math.PI * 0.36;
      horn.position.set(0, 0.14, 0.28);
      head.add(horn);
    }
  }
  torso.add(head);

  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.66, 0);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(isVenom ? 0.23 : 0.16, 12, 10), armorMat);
    const up = new THREE.Mesh(new THREE.CapsuleGeometry(isVenom ? 0.16 : 0.1, 0.3, 6, 10), armorMat);
    up.position.y = -0.24;
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(isVenom ? 0.14 : 0.09, 0.32, 6, 10), armorMat);
    fore.position.y = -0.64;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(isVenom ? 0.16 : 0.11, 10, 8), isVenom ? armorMat : coreMat);
    fist.position.y = -0.9;
    arm.add(sh, up, fore, fist);
    if (isVenom) {
      const talonGeo = new THREE.ConeGeometry(0.025, 0.14, 6);
      const talonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
      [-0.07, 0, 0.07].forEach((tx) => {
        const cl = new THREE.Mesh(talonGeo, talonMat);
        cl.rotation.x = Math.PI;
        cl.position.set(tx, -1.04, 0.05);
        arm.add(cl);
      });
    }
    torso.add(arm);
    return arm;
  };
  const spread = isVenom || archetype === "rhino" ? 0.6 : 0.43;
  const leftArm = makeArm(-spread);
  const rightArm = makeArm(spread);

  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.98, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(isVenom ? 0.18 : 0.12, 0.34, 6, 10), armorMat);
    thigh.position.y = -0.26;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(isVenom ? 0.13 : 0.095, 0.34, 6, 10), armorMat);
    calf.position.y = -0.7;
    leg.add(thigh, calf);
    root.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);

  // Sinuous Curved Biological Tentacles for Venom & Curved Articulated Steel Arms for Doc Ock!
  if (archetype === "ock" || isVenom) {
    const count = isVenom ? 6 : 4;
    const tMat = isVenom
      ? armorMat
      : new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.92, roughness: 0.16 });
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tg = buildCurvedTendril(
        [
          [0, 0, 0],
          [dir * (0.45 + tier * 0.15), 0.55 + tier * 0.25, -0.35],
          [dir * (1.05 + tier * 0.2), 1.05 + tier * 0.25, 0.35],
          [dir * (1.3 + tier * 0.15), 0.65 + tier * 0.18, 0.95],
        ],
        isVenom ? 0.075 : 0.068,
        tMat,
        coreMat
      );
      tg.position.set(dir * 0.24, 0.45 + tier * 0.18, -0.22);
      torso.add(tg);
      tentacles.push(tg);
    }
  }

  // Sky Goblin Sleek Bat-Wing Glider
  let gliderWing: THREE.Group | undefined;
  if (archetype === "goblin") {
    gliderWing = new THREE.Group();
    const wingBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 2.1, 6, 12), armorMat);
    wingBody.rotation.z = Math.PI / 2;
    const thrusterL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), coreMat);
    thrusterL.position.set(-1.1, 0, -0.25);
    const thrusterR = thrusterL.clone();
    thrusterR.position.set(1.1, 0, -0.25);
    gliderWing.add(wingBody, thrusterL, thrusterR);
    root.add(gliderWing);
  }

  const telegraphRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.09, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.95 })
  );
  telegraphRing.position.set(0, 1.5, 0);
  telegraphRing.visible = false;
  root.add(telegraphRing);

  // Volumetric Soft Energy Aura Halo (Zero Low-Poly Wireframe!)
  let auraHalo: THREE.Mesh | undefined;
  if (archetype === "electro" || isVenom) {
    auraHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.07, 12, 48),
      new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 0.55,
      })
    );
    auraHalo.position.set(0, 1.4, 0);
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
  };
}

/**
 * Animates curved Villain tendrils, aura rings & hover pitch smoothly.
 */
export function animateVillainRig(
  rig: ArticulatedVillainRig,
  elapsed: number,
  phaseOffset: number,
  stunned: boolean
): void {
  const speed = stunned ? 1.5 : 4.8;
  rig.tentacles.forEach((t, idx) => {
    const dir = idx % 2 === 0 ? -1 : 1;
    t.rotation.z = dir * Math.sin(elapsed * speed + idx * 1.1 + phaseOffset) * 0.28;
    t.rotation.x = Math.cos(elapsed * speed * 0.8 + idx) * 0.25;
  });
  if (rig.auraHalo) {
    rig.auraHalo.rotation.y = elapsed * (stunned ? 0.3 : 1.9);
    rig.auraHalo.rotation.x = Math.PI / 3 + Math.sin(elapsed * 2) * 0.35;
  }
  if (rig.gliderWing) {
    rig.gliderWing.rotation.z = Math.sin(elapsed * 2.4 + phaseOffset) * 0.14;
  }
}
