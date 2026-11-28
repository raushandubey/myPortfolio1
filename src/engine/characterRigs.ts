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

/**
 * Helper to revolve an anatomical profile cleanly with smooth normals (zero ball-joint seams).
 */
function latheFromProfile(profile: [number, number][], radialSegments = 18): THREE.LatheGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a crisp 3D beveled Spider Emblem for torso chest & back.
 */
function create3DSpiderEmblem(scaleXZ: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.055 * scaleXZ, 1));
  body.scale.set(0.7, 1.8, 0.35);
  g.add(body);

  const legGeo = new THREE.BoxGeometry(0.14 * scaleXZ, 0.015 * scaleXZ, 0.018 * scaleXZ);
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(legGeo);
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
 * Builds an anatomical V-tapered Lathe Spider-Man 3D hero with matte-satin woven carbon-kevlar PBR,
 * contoured human jaw/brow mask, raised 3D emblems, tapered seamless limbs & Symbiote suit swap.
 */
export function createSpiderHeroRig(): ArticulatedHeroRig {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.98;
  root.add(hips);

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
    clearcoatRoughness: 0.55,
  });

  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: 0x172554,
    normalMap: classicPBR.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    metalness: 0.08,
    roughness: 0.62,
    sheen: 0.72,
    sheenRoughness: 0.52,
    clearcoat: 0.06,
  });

  const emblemMat = new THREE.MeshStandardMaterial({
    color: 0x05070c,
    roughness: 0.35,
    metalness: 0.45,
  });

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

  // Sculpted Iliac Pelvis seamlessly flaring into waist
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
  pelvis.castShadow = true;
  hips.add(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  // V-Tapered Athletic Torso (waist -> abs -> wide sculpted pecs/lats -> trapezius neck base)
  const torsoGeo = latheFromProfile([
    [0.162, 0.0],
    [0.172, 0.18],
    [0.215, 0.34],
    [0.278, 0.52],
    [0.255, 0.64],
    [0.115, 0.72],
    [0.088, 0.84],
  ]);
  const torsoMesh = new THREE.Mesh(torsoGeo, mainSuitMat);
  torsoMesh.scale.set(1.12, 1, 0.68);
  torsoMesh.castShadow = true;
  torso.add(torsoMesh);

  // Raised 3D Front & Back Spider Emblems
  const frontEmblem = create3DSpiderEmblem(1.35);
  frontEmblem.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = emblemMat;
  });
  frontEmblem.position.set(0, 0.48, -0.195);

  const backEmblem = create3DSpiderEmblem(1.55);
  backEmblem.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = emblemMat;
  });
  backEmblem.position.set(0, 0.47, 0.195);
  torso.add(frontEmblem, backEmblem);

  // Contoured Craniofacial Masked Skull (sculpted jaw, cheekbones & crown - NOT a plain round sphere!)
  const head = new THREE.Group();
  head.position.set(0, 0.78, 0);
  torso.add(head);

  const skullGeo = latheFromProfile(
    [
      [0.01, -0.01],
      [0.095, 0.03],
      [0.135, 0.11],
      [0.155, 0.21],
      [0.145, 0.29],
      [0.09, 0.35],
      [0.0, 0.37],
    ],
    20
  );
  const cranium = new THREE.Mesh(skullGeo, mainSuitMat);
  cranium.scale.set(0.86, 1.0, 1.04);
  cranium.castShadow = true;
  head.add(cranium);

  // Flush Contoured Expressive Mask Eyes
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.044, 0.016), eyeRimMat);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.028, 0.018), eyeWhiteMat);
    lens.position.z = -0.004;
    eyeGroup.add(frame, lens);
    eyeGroup.position.set(side * 0.056, 0.195, -0.142);
    eyeGroup.rotation.z = side * 0.34;
    eyeGroup.rotation.y = side * -0.26;
    head.add(eyeGroup);
  });

  // Seamless Tapered Athletic Arms (deltoid shoulder -> bicep -> forearm -> cuff -> closed gauntlet)
  const armGeo = latheFromProfile(
    [
      [0.048, -0.74], // closed glove tip
      [0.058, -0.64], // wrist cuff
      [0.072, -0.44], // forearm flexors
      [0.064, -0.34], // elbow
      [0.084, -0.16], // bicep peak
      [0.105, -0.01], // rounded deltoid rooted inside torso traps
      [0.02, 0.06],
    ],
    14
  );

  const makeArm = () => {
    const g = new THREE.Group();
    const upperMesh = new THREE.Mesh(armGeo, mainSuitMat);
    upperMesh.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.045, 12), eyeRimMat);
    band.position.y = -0.62;
    g.add(upperMesh, band);
    return g;
  };

  const leftArm = makeArm();
  leftArm.position.set(-0.285, 0.57, 0);
  leftArm.rotation.z = -0.14;
  const rightArm = makeArm();
  rightArm.position.set(0.285, 0.57, 0);
  rightArm.rotation.z = 0.14;
  const rightHandTip = new THREE.Object3D();
  rightHandTip.position.set(0, -0.72, 0);
  rightArm.add(rightHandTip);
  torso.add(leftArm, rightArm);

  // Seamless Sculpted Quadricep -> Calf -> Tactical Boot Legs
  const thighGeo = latheFromProfile(
    [
      [0.074, -0.46], // knee
      [0.105, -0.22], // sculpted quadricep sweep
      [0.118, -0.04], // hip socket cleanly inside pelvis
      [0.02, 0.04],
    ],
    14
  );
  const calfGeo = latheFromProfile(
    [
      [0.056, -0.92], // ankle
      [0.082, -0.68], // athletic gastrocnemius calf
      [0.072, -0.46], // knee overlap
    ],
    14
  );

  const makeLeg = () => {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(thighGeo, secondaryMat);
    thigh.castShadow = true;
    const calf = new THREE.Mesh(calfGeo, mainSuitMat);
    calf.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.085, 0.21), mainSuitMat);
    boot.position.set(0, -0.94, -0.045);
    boot.castShadow = true;
    g.add(thigh, calf, boot);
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

  // Organic Sinuous Symbiote Suit Back Tendrils curling up behind shoulders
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

  root.scale.setScalar(1.38);

  const setSymbioteMode = (enabled: boolean) => {
    mainSuitMat.map = enabled ? symbiotePBR.map : classicPBR.map;
    mainSuitMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
    mainSuitMat.roughness = enabled ? 0.24 : 0.58;
    mainSuitMat.clearcoat = enabled ? 0.78 : 0.08;
    mainSuitMat.sheen = enabled ? 0.25 : 0.85;
    mainSuitMat.needsUpdate = true;

    secondaryMat.color.setHex(enabled ? 0x07080d : 0x172554);
    secondaryMat.normalMap = enabled ? symbiotePBR.normalMap : classicPBR.normalMap;
    secondaryMat.roughness = enabled ? 0.24 : 0.62;
    secondaryMat.clearcoat = enabled ? 0.75 : 0.06;

    emblemMat.color.setHex(enabled ? 0xf8fafc : 0x05070c);
    emblemMat.emissive.setHex(enabled ? 0xdbeafe : 0x000000);
    emblemMat.emissiveIntensity = enabled ? 0.35 : 0;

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
 * Updates procedural skeletal poses smoothly without GC.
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
    t.rotation.x = 0.18 + Math.sin(phase * 7 + idx) * 0.22;
    t.rotation.z = Math.cos(phase * 6 + idx) * 0.18;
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
    rig.hips.rotation.x = 0.24;
    rig.torso.rotation.set(0.22, s * 0.55, 0);
    rig.rightArm.rotation.set(-1.95, 0, -0.25);
    rig.leftArm.rotation.set(0.65, 0, 0.42);
    rig.rightLeg.rotation.set(-0.48, 0, 0);
    rig.leftLeg.rotation.set(0.26, 0, 0);
    rig.head.rotation.x = -0.14;
  } else if (mode === "sprint") {
    rig.hips.rotation.x = 0.22;
    rig.torso.rotation.set(0.15, 0, 0);
    rig.rightArm.rotation.set(s * 0.95, 0, 0.16);
    rig.leftArm.rotation.set(-s * 0.95, 0, -0.16);
    rig.rightLeg.rotation.set(-s * 0.95, 0, 0);
    rig.leftLeg.rotation.set(s * 0.95, 0, 0);
    rig.head.rotation.x = -0.12;
  } else {
    rig.hips.rotation.x = 0.04;
    rig.torso.rotation.set(0.06, 0, 0);
    rig.rightArm.rotation.set(0.12 + Math.sin(phase * 2) * 0.05, 0, 0.18);
    rig.leftArm.rotation.set(0.12 - Math.sin(phase * 2) * 0.05, 0, -0.18);
    rig.rightLeg.rotation.set(-0.14, 0, 0.05);
    rig.leftLeg.rotation.set(0.1, 0, -0.05);
    rig.head.rotation.x = -0.04;
  }
}

/**
 * Builds sculpted Lathe/Tube PBR rigs for hulking Venom (roaring fanged beast + white chest spider + 6 tentacles),
 * Doc Octo-Arm, Electro, Iron Rhino, Sky Goblin, Kraven & Enforcers without exposed toy ball-joints.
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
  if (venomPBR) {
    venomPBR.map.repeat.set(3, 3);
    venomPBR.normalMap.repeat.set(4, 4);
  }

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
    normalScale: isVenom ? new THREE.Vector2(1.4, 1.4) : new THREE.Vector2(0, 0),
    metalness: isVenom ? 0.18 : 0.65,
    roughness: isVenom ? 0.18 : 0.34,
    clearcoat: isVenom ? 0.92 : 0.45,
    clearcoatRoughness: 0.1,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const torso = new THREE.Group();
  torso.position.y = 1.02;
  root.add(torso);

  // Sculpted Monstrous / Armored Lathe V-Tapered Torso (zero boxy gap)
  const widthMul = isVenom || archetype === "rhino" ? 1.48 : 1.05;
  const torsoMesh = new THREE.Mesh(
    latheFromProfile([
      [0.01, -0.05],
      [0.18 * widthMul, 0.05],
      [0.2 * widthMul, 0.25],
      [0.31 * widthMul, 0.56],
      [0.3 * widthMul, 0.72],
      [0.15 * widthMul, 0.86],
      [0.09, 0.96],
    ]),
    armorMat
  );
  torsoMesh.scale.set(1.15, 1.04, 0.72);
  torsoMesh.castShadow = true;
  torso.add(torsoMesh);

  if (isVenom) {
    const chestLogoMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.3,
      roughness: 0.2,
    });
    const venomLogo = create3DSpiderEmblem(2.35);
    venomLogo.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = chestLogoMat;
    });
    venomLogo.position.set(0, 0.52, 0.31);
    torso.add(venomLogo);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.96, 0.04);
  const skull = new THREE.Mesh(
    latheFromProfile([
      [0.01, 0],
      [0.13, 0.05],
      [0.19, 0.18],
      [0.2, 0.31],
      [0.13, 0.41],
      [0, 0.44],
    ]),
    armorMat
  );
  skull.scale.set(isVenom ? 1.18 : 0.95, 1.04, isVenom ? 1.24 : 1.05);
  skull.castShadow = true;
  head.add(skull);

  if (isVenom) {
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 0.6 });
    [-1, 1].forEach((dir) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.048, 0.02), eyeMat);
      eye.rotation.z = dir * -0.46;
      eye.rotation.y = dir * 0.26;
      eye.position.set(dir * 0.105, 0.24, 0.22);
      head.add(eye);
    });
    const mawMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.25 });
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.2), armorMat);
    jaw.position.set(0, 0.05, 0.14);
    const gum = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.14), mawMat);
    gum.position.set(0, 0.1, 0.19);
    head.add(jaw, gum);

    const fangGeo = new THREE.ConeGeometry(0.02, 0.075, 6);
    for (let f = -3; f <= 3; f++) {
      const topF = new THREE.Mesh(fangGeo, eyeMat);
      topF.rotation.x = Math.PI;
      topF.position.set(f * 0.034, 0.14, 0.25);
      const botF = new THREE.Mesh(fangGeo, eyeMat);
      botF.position.set(f * 0.032, 0.07, 0.24);
      head.add(topF, botF);
    }
  } else {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.052, 0.04), coreMat);
    visor.position.set(0, 0.22, 0.18);
    head.add(visor);
    if (archetype === "rhino") {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 10), coreMat);
      horn.rotation.x = Math.PI * 0.36;
      horn.position.set(0, 0.28, 0.26);
      head.add(horn);
    }
  }
  torso.add(head);

  const armProfile = latheFromProfile([
    [0.06, -0.88],
    [0.085 * (isVenom ? 1.4 : 1.0), -0.66],
    [0.105 * (isVenom ? 1.45 : 1.0), -0.35],
    [0.135 * (isVenom ? 1.55 : 1.0), -0.02],
    [0.03, 0.08],
  ]);

  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.68, 0);
    const limb = new THREE.Mesh(armProfile, armorMat);
    limb.castShadow = true;
    arm.add(limb);
    if (isVenom) {
      const talonGeo = new THREE.ConeGeometry(0.022, 0.13, 6);
      const talonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
      [-0.065, 0, 0.065].forEach((tx) => {
        const cl = new THREE.Mesh(talonGeo, talonMat);
        cl.rotation.x = Math.PI;
        cl.position.set(tx, -0.95, 0.05);
        arm.add(cl);
      });
    }
    torso.add(arm);
    return arm;
  };
  const spread = isVenom || archetype === "rhino" ? 0.56 : 0.38;
  const leftArm = makeArm(-spread);
  const rightArm = makeArm(spread);

  const legProfile = latheFromProfile([
    [0.075 * (isVenom ? 1.2 : 1.0), -0.98],
    [0.105 * (isVenom ? 1.3 : 1.0), -0.55],
    [0.135 * (isVenom ? 1.35 : 1.0), -0.15],
    [0.04, 0.05],
  ]);
  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 1.02, 0);
    const limb = new THREE.Mesh(legProfile, armorMat);
    limb.castShadow = true;
    leg.add(limb);
    root.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);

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
        isVenom ? 0.068 : 0.065,
        tMat,
        coreMat
      );
      tg.position.set(dir * 0.22, 0.48 + tier * 0.18, -0.2);
      torso.add(tg);
      tentacles.push(tg);
    }
  }

  let gliderWing: THREE.Group | undefined;
  if (archetype === "goblin") {
    gliderWing = new THREE.Group();
    const wingBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 0.7), armorMat);
    const thrusterL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), coreMat);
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

  let auraHalo: THREE.Mesh | undefined;
  if (archetype === "electro" || isVenom) {
    auraHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.06, 12, 48),
      new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 0.45,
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
