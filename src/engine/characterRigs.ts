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
  shieldOrb?: THREE.Mesh;
  gliderWing?: THREE.Group;
  tentacles: THREE.Group[];
  coreMat: THREE.MeshStandardMaterial;
}

/**
 * Generates high-detail Red/Blue Webbed Spider-Man and Obsidian Symbiote chest/suit CanvasTextures.
 */
function createSpiderSuitTexture(symbiote: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = symbiote ? "#09090b" : "#b91c1c";
  ctx.fillRect(0, 0, 256, 256);

  if (!symbiote) {
    // Royal Blue Side Flanks
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 150, 256, 106);
  }

  // Fine Hex/Spider Webbing Lines
  ctx.strokeStyle = symbiote ? "rgba(168, 85, 247, 0.25)" : "rgba(15, 23, 42, 0.65)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 156);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * 0.6);
    ctx.lineTo(256, i * 0.6);
    ctx.stroke();
  }

  // Stylized Spider Chest Emblem
  ctx.fillStyle = symbiote ? "#ffffff" : "#09090b";
  ctx.beginPath();
  ctx.ellipse(128, 92, 14, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = symbiote ? "#ffffff" : "#09090b";
  [-1, 1].forEach((dir) => {
    for (let leg = 0; leg < 4; leg++) {
      ctx.beginPath();
      ctx.moveTo(128, 88 + (leg - 1.5) * 6);
      ctx.lineTo(128 + dir * (28 + leg * 4), 68 + leg * 16);
      ctx.lineTo(128 + dir * (36 + leg * 2), 82 + leg * 18);
      ctx.stroke();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates Venom's glossy obsidian carapace + razor-white jagged spider symbol texture.
 */
function createVenomTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#050507");
  grad.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Muscular organic vein sheen
  ctx.strokeStyle = "rgba(139, 92, 246, 0.3)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * 256, 0);
    ctx.bezierCurveTo(Math.random() * 256, 90, Math.random() * 256, 170, Math.random() * 256, 256);
    ctx.stroke();
  }

  // Massive Jagged White Venom Chest Spider Emblem
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(128, 108, 22, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  [-1, 1].forEach((dir) => {
    for (let leg = 0; leg < 4; leg++) {
      ctx.beginPath();
      ctx.moveTo(128, 98 + (leg - 1.5) * 9);
      ctx.lineTo(128 + dir * 56, 46 + leg * 36);
      ctx.lineTo(128 + dir * 74, 88 + leg * 38);
      ctx.stroke();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an anatomical sculpted Spider-Man 3D rig supporting Red/Blue Classic & Black Symbiote suits.
 */
export function createSpiderHeroRig(): ArticulatedHeroRig {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 1.05;
  root.add(hips);

  const classicTex = createSpiderSuitTexture(false);
  const symbioteTex = createSpiderSuitTexture(true);

  const redArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: classicTex,
    metalness: 0.25,
    roughness: 0.35,
    clearcoat: 0.7,
  });
  const blueArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    metalness: 0.28,
    roughness: 0.38,
    clearcoat: 0.55,
  });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeRimMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  const tendrilMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    emissive: 0x581c87,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });

  // Sculpted Athletic Pelvis
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.24, 12), blueArmorMat);
  hips.add(pelvis);

  // V-Tapered Athletic Torso + Abs
  const torso = new THREE.Group();
  torso.position.y = 0.14;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.68, 12), redArmorMat);
  chest.scale.set(1.05, 1, 0.72);
  chest.position.y = 0.36;
  torso.add(chest);

  // Deltoid Shoulder Bulbs
  const shoulderGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const shL = new THREE.Mesh(shoulderGeo, redArmorMat);
  shL.position.set(-0.36, 0.64, 0);
  const shR = new THREE.Mesh(shoulderGeo, redArmorMat);
  shR.position.set(0.36, 0.64, 0);
  torso.add(shL, shR);

  // Sculpted Masked Spider-Man Head + Sharp White Triangular Eye Lenses
  const head = new THREE.Group();
  head.position.set(0, 0.78, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), redArmorMat);
  cranium.scale.set(0.92, 1.08, 1.02);
  cranium.position.y = 0.18;
  head.add(cranium);

  const makeSpiderEye = (side: number) => {
    const eyeGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.04), eyeRimMat);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.05), eyeWhiteMat);
    eyeGroup.add(frame, lens);
    eyeGroup.position.set(side * 0.082, 0.2, -0.2);
    eyeGroup.rotation.z = side * 0.34;
    eyeGroup.rotation.y = side * -0.22;
    return eyeGroup;
  };
  head.add(makeSpiderEye(-1), makeSpiderEye(1));

  // Tapered Muscular Arms + Gauntlet Web Shooters
  const makeArm = () => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.42, 10), blueArmorMat);
    upper.position.y = -0.21;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.4, 10), redArmorMat);
    fore.position.y = -0.6;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), redArmorMat);
    fist.position.y = -0.82;
    g.add(upper, fore, fist);
    return g;
  };

  const leftArm = makeArm();
  leftArm.position.set(-0.39, 0.64, 0);
  const rightArm = makeArm();
  rightArm.position.set(0.39, 0.64, 0);
  const rightHandTip = new THREE.Object3D();
  rightHandTip.position.set(0, -0.84, 0);
  rightArm.add(rightHandTip);
  torso.add(leftArm, rightArm);

  // Tapered Muscular Thighs + Calf Boots
  const makeLeg = () => {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.5, 10), blueArmorMat);
    thigh.position.y = -0.25;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.48, 10), redArmorMat);
    shin.position.y = -0.72;
    g.add(thigh, shin);
    return g;
  };

  const leftLeg = makeLeg();
  leftLeg.position.set(-0.15, -0.05, 0);
  const rightLeg = makeLeg();
  rightLeg.position.set(0.15, -0.05, 0);
  hips.add(leftLeg, rightLeg);

  // Underarm Translucent Spider-Web Wings
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([0, 0.56, 0.08, 1.5, 0.42, -0.4, 0.22, -0.28, 0.3]), 3)
  );
  wingGeo.computeVertexNormals();
  const wingRight = new THREE.Mesh(wingGeo, wingMat);
  wingRight.position.set(0.24, 0.1, 0);
  const wingLeft = new THREE.Mesh(wingGeo, wingMat);
  wingLeft.scale.x = -1;
  wingLeft.position.set(-0.24, 0.1, 0);
  torso.add(wingLeft, wingRight);

  // Retractable Symbiote Suit Back Tendrils (visible only when Symbiote Surge [B] active)
  const symbioteTendrils: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const tGroup = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.025, 0.95, 6), tendrilMat);
    s1.position.y = 0.45;
    tGroup.add(s1);
    tGroup.position.set((i - 1.5) * 0.16, 0.55, 0.22);
    tGroup.visible = false;
    torso.add(tGroup);
    symbioteTendrils.push(tGroup);
  }

  root.scale.setScalar(1.38);

  const setSymbioteMode = (enabled: boolean) => {
    redArmorMat.map = enabled ? symbioteTex : classicTex;
    redArmorMat.needsUpdate = true;
    blueArmorMat.color.setHex(enabled ? 0x09090b : 0x1d4ed8);
    eyeWhiteMat.color.setHex(enabled ? 0xf8fafc : 0xffffff);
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
 * Animates Spider-Man rig across swing, glide, strike, sprint, and idle states.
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
    t.rotation.x = 0.65 + Math.sin(phase * 7 + idx) * 0.35;
    t.rotation.z = (idx - 1.5) * 0.42 + Math.cos(phase * 6 + idx) * 0.2;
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
 * Builds 3D anatomical Villain rigs for Venom, Doc Ock, Electro, Rhino, Goblin, Kraven & Enforcers.
 */
export function createVillainRig(archetype: VillainArchetype): ArticulatedVillainRig {
  const root = new THREE.Group();
  const tentacles: THREE.Group[] = [];

  const scale =
    archetype === "venom"
      ? 3.4
      : archetype === "rhino"
        ? 2.65
        : archetype === "ock" || archetype === "electro" || archetype === "goblin"
          ? 2.25
          : archetype === "kraven"
            ? 2.1
            : 1.55;

  const isVenom = archetype === "venom";
  const bodyColor =
    isVenom
      ? 0xffffff
      : archetype === "electro"
        ? 0x0f172a
        : archetype === "rhino"
          ? 0x475569
          : archetype === "ock"
            ? 0x14532d
            : archetype === "goblin"
              ? 0x4c1d95
              : archetype === "kraven"
                ? 0x78350f
                : 0x18181b;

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
    color: bodyColor,
    map: isVenom ? createVenomTexture() : null,
    metalness: isVenom ? 0.35 : 0.72,
    roughness: isVenom ? 0.14 : 0.26,
    clearcoat: 0.95,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });

  const torso = new THREE.Group();
  torso.position.y = 1.2;
  root.add(torso);

  const chestWidth = isVenom || archetype === "rhino" ? 0.56 : 0.36;
  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(chestWidth, chestWidth * 0.65, 0.85, 12),
    armorMat
  );
  chest.scale.set(1.1, 1, 0.75);
  chest.position.y = 0.42;
  torso.add(chest);

  const head = new THREE.Group();
  head.position.set(0, 1.04, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(isVenom ? 0.28 : 0.22, 14, 12), armorMat);
  head.add(skull);

  if (isVenom) {
    // Venom Jagged White Eyes + Snarling Crimson Maw + Fangs!
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach((dir) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.06), eyeMat);
      eye.position.set(dir * 0.11, 0.09, 0.24);
      eye.rotation.z = dir * -0.45;
      head.add(eye);
    });
    const maw = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.11, 0.15),
      new THREE.MeshBasicMaterial({ color: 0x991b1b })
    );
    maw.position.set(0, -0.1, 0.2);
    const fangs = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.16), eyeMat);
    fangs.position.set(0, -0.07, 0.21);
    head.add(maw, fangs);
  } else {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.12), coreMat);
    visor.position.set(0, 0.04, 0.18);
    head.add(visor);
    if (archetype === "rhino") {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.48, 8), coreMat);
      horn.rotation.x = Math.PI * 0.38;
      horn.position.set(0, 0.14, 0.28);
      head.add(horn);
    }
  }
  torso.add(head);

  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.72, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(isVenom ? 0.22 : 0.16, 10, 10), armorMat);
    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(isVenom ? 0.15 : 0.11, isVenom ? 0.12 : 0.09, 0.85, 10),
      armorMat
    );
    forearm.position.y = -0.45;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(isVenom ? 0.17 : 0.12, 8, 8), coreMat);
    fist.position.y = -0.9;
    arm.add(shoulder, forearm, fist);
    torso.add(arm);
    return arm;
  };
  const spread = isVenom || archetype === "rhino" ? 0.62 : 0.45;
  const leftArm = makeArm(-spread);
  const rightArm = makeArm(spread);

  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 1.0, 0);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 1.0, 10), armorMat);
    mesh.position.y = -0.5;
    leg.add(mesh);
    root.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);

  // Doc Ock 4 Mechanical Tentacles OR Venom 6 Writhing Symbiote Tendrils!
  if (archetype === "ock" || isVenom) {
    const count = isVenom ? 6 : 4;
    const tMat = isVenom ? armorMat : new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 });
    for (let i = 0; i < count; i++) {
      const tGroup = new THREE.Group();
      tGroup.position.set((i % 2 === 0 ? -1 : 1) * (0.28 + (i % 3) * 0.12), 0.55 + Math.floor(i / 2) * 0.2, -0.2);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.04, 1.8, 8), tMat);
      seg.position.y = 0.85;
      const claw = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), coreMat);
      claw.position.y = 1.8;
      tGroup.add(seg, claw);
      torso.add(tGroup);
      tentacles.push(tGroup);
    }
  }

  // Sky Goblin Bat-Glider beneath feet!
  let gliderWing: THREE.Group | undefined;
  if (archetype === "goblin") {
    gliderWing = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.85), armorMat);
    const jetL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), coreMat);
    jetL.position.set(-1.1, 0, -0.35);
    const jetR = jetL.clone();
    jetR.position.set(1.1, 0, -0.35);
    gliderWing.add(deck, jetL, jetR);
    root.add(gliderWing);
  }

  // Parry Telegraph Halo
  const telegraphRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.09, 12, 32),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.95 })
  );
  telegraphRing.position.set(0, 1.5, 0);
  telegraphRing.visible = false;
  root.add(telegraphRing);

  let shieldOrb: THREE.Mesh | undefined;
  if (archetype === "electro" || isVenom) {
    shieldOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.85, 1),
      new THREE.MeshBasicMaterial({
        color: glowColor,
        wireframe: true,
        transparent: true,
        opacity: 0.34,
      })
    );
    shieldOrb.position.set(0, 1.4, 0);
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
    gliderWing,
    tentacles,
    coreMat,
  };
}

/**
 * Animates Villain tentacles, shield arcs, and glider hovering without heap allocations.
 */
export function animateVillainRig(
  rig: ArticulatedVillainRig,
  elapsed: number,
  phaseOffset: number,
  stunned: boolean
): void {
  const speed = stunned ? 1.5 : 5.2;
  rig.tentacles.forEach((t, idx) => {
    const dir = idx % 2 === 0 ? -1 : 1;
    t.rotation.z = dir * (0.65 + Math.sin(elapsed * speed + idx * 1.1 + phaseOffset) * 0.42);
    t.rotation.x = -0.35 + Math.cos(elapsed * speed * 0.8 + idx) * 0.35;
  });
  if (rig.shieldOrb) {
    rig.shieldOrb.rotation.y = elapsed * (stunned ? 0.2 : 1.45);
    rig.shieldOrb.rotation.x = elapsed * 0.75;
  }
  if (rig.gliderWing) {
    rig.gliderWing.rotation.z = Math.sin(elapsed * 2.4 + phaseOffset) * 0.14;
  }
}
