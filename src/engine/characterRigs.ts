import * as THREE from "three";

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
}

export type VillainArchetype = "enforcer" | "brute" | "phantom" | "titan";

export interface ArticulatedVillainRig {
  root: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  telegraphRing: THREE.Mesh;
  shieldOrb?: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
}

/**
 * Builds an articulated 3D Cyber-Spider hero character rig with deployable web-wings.
 */
export function createSpiderHeroRig(): ArticulatedHeroRig {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 1.05;
  root.add(hips);

  const suitRed = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    metalness: 0.45,
    roughness: 0.25,
    clearcoat: 1.0,
  });
  const suitDark = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.65,
    roughness: 0.3,
    clearcoat: 0.6,
  });
  const cyanEmissive = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    roughness: 0.15,
  });

  // Pelvis
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.3), suitDark);
  hips.add(pelvis);

  // Torso
  const torso = new THREE.Group();
  torso.position.y = 0.14;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.68, 0.34), suitRed);
  chest.position.y = 0.36;
  torso.add(chest);

  const spinePlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.38), suitDark);
  spinePlate.position.y = 0.36;
  torso.add(spinePlate);

  // Glowing Spider Crest (front & back)
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), cyanEmissive);
  crest.position.set(0, 0.4, 0.19);
  crest.scale.set(1.2, 1.5, 0.4);
  torso.add(crest);

  const backCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), cyanEmissive);
  backCore.position.set(0, 0.4, -0.2);
  backCore.scale.set(1.1, 1.4, 0.45);
  torso.add(backCore);

  // Head + Glowing Angular Eyes
  const head = new THREE.Group();
  head.position.set(0, 0.78, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), suitRed);
  cranium.scale.set(0.95, 1.08, 1.05);
  cranium.position.y = 0.18;
  head.add(cranium);

  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.04), eyeMat);
  leftEye.position.set(-0.08, 0.2, -0.21);
  leftEye.rotation.z = -0.28;
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.04), eyeMat);
  rightEye.position.set(0.08, 0.2, -0.21);
  rightEye.rotation.z = 0.28;
  head.add(leftEye, rightEye);

  // Arms + Gauntlets + Web Emitter Anchor
  const makeLimb = (w: number, h: number, upperMat: THREE.Material, lowerMat: THREE.Material) => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.52, w), upperMat);
    upper.position.y = -h * 0.26;
    const lower = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h * 0.5, w * 0.9), lowerMat);
    lower.position.y = -h * 0.74;
    g.add(upper, lower);
    return g;
  };

  const leftArm = makeLimb(0.18, 0.78, suitRed, suitDark);
  leftArm.position.set(-0.4, 0.62, 0);
  torso.add(leftArm);

  const rightArm = makeLimb(0.18, 0.78, suitRed, suitDark);
  rightArm.position.set(0.4, 0.62, 0);
  const rightHandTip = new THREE.Object3D();
  rightHandTip.position.set(0, -0.82, 0);
  rightArm.add(rightHandTip);
  torso.add(rightArm);

  // Legs + Boots
  const leftLeg = makeLimb(0.21, 0.95, suitDark, suitRed);
  leftLeg.position.set(-0.16, -0.05, 0);
  hips.add(leftLeg);

  const rightLeg = makeLimb(0.21, 0.95, suitDark, suitRed);
  rightLeg.position.set(0.16, -0.05, 0);
  hips.add(rightLeg);

  // Deployable Underarm / Back Web-Wings
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([
        0, 0.55, 0.1,
        1.55, 0.45, -0.45,
        0.25, -0.3, 0.35,
      ]),
      3
    )
  );
  wingGeo.computeVertexNormals();

  const wingRight = new THREE.Mesh(wingGeo, wingMat);
  wingRight.position.set(0.28, 0.1, 0);
  const wingLeft = new THREE.Mesh(wingGeo, wingMat);
  wingLeft.scale.x = -1;
  wingLeft.position.set(-0.28, 0.1, 0);
  torso.add(wingLeft, wingRight);

  root.scale.setScalar(1.35);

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
  };
}

/**
 * Updates procedural skeletal poses for swing, glide, combat strike, or ground run.
 */
export function animateHeroRig(
  rig: ArticulatedHeroRig,
  mode: "swing" | "glide" | "strike" | "sprint" | "idle",
  phase: number,
  wingDeploy: number
): void {
  const s = Math.sin(phase * 10);
  const wingScale = Math.max(0.05, wingDeploy);
  rig.wingRight.scale.set(wingScale, wingScale, 1);
  rig.wingLeft.scale.set(-wingScale, wingScale, 1);
  rig.wingRight.visible = wingDeploy > 0.08;
  rig.wingLeft.visible = wingDeploy > 0.08;

  if (mode === "swing") {
    rig.hips.rotation.x = 0.42;
    rig.torso.rotation.x = 0.25;
    rig.rightArm.rotation.set(-2.55, 0, -0.15); // Extended toward web anchor
    rig.leftArm.rotation.set(0.75, 0, 0.45);
    rig.rightLeg.rotation.set(-1.1, 0, -0.12); // Athletic knee tuck
    rig.leftLeg.rotation.set(-0.55, 0, 0.12);
    rig.head.rotation.x = -0.35;
  } else if (mode === "glide") {
    rig.hips.rotation.x = 1.15;
    rig.torso.rotation.x = 0.22;
    rig.rightArm.rotation.set(-0.35, 0, -1.25); // Wing spread eagle
    rig.leftArm.rotation.set(-0.35, 0, 1.25);
    rig.rightLeg.rotation.set(0.18 + s * 0.06, 0, -0.15);
    rig.leftLeg.rotation.set(0.18 - s * 0.06, 0, 0.15);
    rig.head.rotation.x = -0.7;
  } else if (mode === "strike") {
    rig.hips.rotation.x = 0.55;
    rig.torso.rotation.set(0.3, s * 0.6, 0);
    rig.rightArm.rotation.set(-2.1, 0, -0.35);
    rig.leftArm.rotation.set(0.95, 0, 0.55);
    rig.rightLeg.rotation.set(-1.35, 0, 0);
    rig.leftLeg.rotation.set(0.45, 0, 0);
    rig.head.rotation.x = -0.25;
  } else if (mode === "sprint") {
    rig.hips.rotation.x = 0.22;
    rig.torso.rotation.x = 0.15;
    rig.rightArm.rotation.set(s * 0.9, 0, -0.18);
    rig.leftArm.rotation.set(-s * 0.9, 0, 0.18);
    rig.rightLeg.rotation.set(-s * 0.95, 0, 0);
    rig.leftLeg.rotation.set(s * 0.95, 0, 0);
    rig.head.rotation.x = -0.12;
  } else {
    rig.hips.rotation.x = 0.08;
    rig.torso.rotation.x = 0.1;
    rig.rightArm.rotation.set(0.2 + Math.sin(phase * 2) * 0.05, 0, -0.22);
    rig.leftArm.rotation.set(0.2 - Math.sin(phase * 2) * 0.05, 0, 0.22);
    rig.rightLeg.rotation.set(-0.25, 0, -0.08);
    rig.leftLeg.rotation.set(0.15, 0, 0.08);
    rig.head.rotation.x = -0.05;
  }
}

/**
 * Builds an articulated 3D villain rig sized and stylized by archetype.
 */
export function createVillainRig(archetype: VillainArchetype): ArticulatedVillainRig {
  const root = new THREE.Group();
  const scale =
    archetype === "titan" ? 3.8 : archetype === "phantom" ? 2.4 : archetype === "brute" ? 1.85 : 1.5;

  const primaryColor =
    archetype === "titan"
      ? 0x1e1b4b
      : archetype === "phantom"
        ? 0x3b0764
        : archetype === "brute"
          ? 0x451a03
          : 0x18181b;
  const glowColor =
    archetype === "titan"
      ? 0xf59e0b
      : archetype === "phantom"
        ? 0xa855f7
        : archetype === "brute"
          ? 0xfb923c
          : 0xf43f5e;

  const armorMat = new THREE.MeshPhysicalMaterial({
    color: primaryColor,
    metalness: 0.78,
    roughness: 0.22,
    clearcoat: 0.85,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const torso = new THREE.Group();
  torso.position.y = 1.25;
  root.add(torso);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(archetype === "brute" || archetype === "titan" ? 0.92 : 0.66, 0.82, 0.45),
    armorMat
  );
  chest.position.y = 0.4;
  torso.add(chest);

  const chestReactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), coreMat);
  chestReactor.position.set(0, 0.44, 0.24);
  torso.add(chestReactor);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), armorMat);
  head.position.set(0, 1.02, 0);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.12), coreMat);
  visor.position.set(0, 1.04, 0.14);
  torso.add(head, visor);

  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.72, 0);
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), coreMat);
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.78, 0.22), armorMat);
    forearm.position.y = -0.45;
    arm.add(pauldron, forearm);
    torso.add(arm);
    return arm;
  };

  const armSpread = archetype === "brute" || archetype === "titan" ? 0.6 : 0.45;
  const leftArm = makeArm(-armSpread);
  const rightArm = makeArm(armSpread);

  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 1.0, 0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.0, 0.26), armorMat);
    mesh.position.y = -0.5;
    leg.add(mesh);
    root.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);

  // Parry Warning Telegraph Ring (flashes bright crimson/gold before strike)
  const telegraphRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.08, 12, 32),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.9 })
  );
  telegraphRing.position.set(0, 1.5, 0);
  telegraphRing.visible = false;
  root.add(telegraphRing);

  let shieldOrb: THREE.Mesh | undefined;
  if (archetype === "titan" || archetype === "phantom") {
    shieldOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.75, 1),
      new THREE.MeshBasicMaterial({
        color: glowColor,
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      })
    );
    shieldOrb.position.set(0, 1.35, 0);
    root.add(shieldOrb);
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
    shieldOrb,
    coreMat,
  };
}
