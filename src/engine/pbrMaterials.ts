import * as THREE from "three";

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates realistic architectural skyscraper curtain-wall PBR maps (mullions, tinted glass, blinds, warm interiors).
 */
export function createRealisticSkyscraperPBR(): PBRMapSet {
  const w = 512;
  const h = 1024;

  const baseC = document.createElement("canvas");
  baseC.width = w;
  baseC.height = h;
  const bCtx = baseC.getContext("2d")!;

  const roughC = document.createElement("canvas");
  roughC.width = w;
  roughC.height = h;
  const rCtx = roughC.getContext("2d")!;

  const bumpC = document.createElement("canvas");
  bumpC.width = w;
  bumpC.height = h;
  const nCtx = bumpC.getContext("2d")!;

  const emC = document.createElement("canvas");
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext("2d")!;

  // Dark brushed anodized aluminum frame base
  bCtx.fillStyle = "#161d29";
  bCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = "#888888"; // Matte structural concrete/aluminum mullions
  rCtx.fillRect(0, 0, w, h);

  nCtx.fillStyle = "#d8d8d8"; // Raised mullions
  nCtx.fillRect(0, 0, w, h);

  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  const cols = 10;
  const rows = 32;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    // Structural spandrel concrete slab between floors
    bCtx.fillStyle = r % 8 === 0 ? "#0f172a" : "#1a2232";
    bCtx.fillRect(0, r * ch, w, 6);
    nCtx.fillStyle = "#ffffff";
    nCtx.fillRect(0, r * ch, w, 6);

    const floorOccupiedRate = r % 5 === 0 ? 0.65 : Math.random() > 0.25 ? 0.36 : 0.08;

    for (let c = 0; c < cols; c++) {
      const px = c * cw + 4;
      const py = r * ch + 7;
      const pw = cw - 8;
      const ph = ch - 10;

      // Reflective smoked curtain-wall glass gradient
      const glassGrad = bCtx.createLinearGradient(px, py, px, py + ph);
      glassGrad.addColorStop(0, "#0b192e");
      glassGrad.addColorStop(0.55, "#152b47");
      glassGrad.addColorStop(1, "#0a1426");
      bCtx.fillStyle = glassGrad;
      bCtx.fillRect(px, py, pw, ph);

      // Smooth glossy window pane roughness (low roughness = crisp sky/reflection!)
      rCtx.fillStyle = "#141414";
      rCtx.fillRect(px, py, pw, ph);

      // Recessed glass depth
      nCtx.fillStyle = "#525252";
      nCtx.fillRect(px, py, pw, ph);

      // Subtle architectural blind texture inside glass
      if (Math.random() > 0.38) {
        const blindDrop = ph * (0.25 + Math.random() * 0.45);
        bCtx.fillStyle = "rgba(30, 45, 70, 0.45)";
        bCtx.fillRect(px, py, pw, blindDrop);
      }

      // Realistic warm-tungsten or soft office illumination (no saturated cartoon neon!)
      if (Math.random() < floorOccupiedRate) {
        const warmth = Math.random();
        const interiorGrad = eCtx.createLinearGradient(px, py, px, py + ph);
        if (warmth < 0.72) {
          interiorGrad.addColorStop(0, "rgba(255, 224, 178, 0.85)");
          interiorGrad.addColorStop(0.65, "rgba(245, 195, 132, 0.55)");
          interiorGrad.addColorStop(1, "rgba(120, 85, 50, 0.15)");
        } else {
          interiorGrad.addColorStop(0, "rgba(219, 234, 254, 0.75)");
          interiorGrad.addColorStop(0.7, "rgba(147, 197, 253, 0.35)");
          interiorGrad.addColorStop(1, "rgba(30, 58, 138, 0.1)");
        }
        eCtx.fillStyle = interiorGrad;
        eCtx.fillRect(px, py + 2, pw, ph - 3);
      }
    }
  }

  const configureTex = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const map = configureTex(baseC, true);
  const roughnessMap = configureTex(roughC, false);
  const bumpMap = configureTex(bumpC, false);
  const emissiveMap = configureTex(emC, true);

  return {
    map,
    roughnessMap,
    bumpMap,
    emissiveMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      emissiveMap.dispose();
    },
  };
}

/**
 * Generates photorealistic rain-soaked asphalt with puddles (glossy patches), tarmac grit, lane wear, & crosswalks.
 */
export function createWetAsphaltPBR(): PBRMapSet {
  const s = 512;
  const baseC = document.createElement("canvas");
  baseC.width = s;
  baseC.height = s;
  const bCtx = baseC.getContext("2d")!;

  const roughC = document.createElement("canvas");
  roughC.width = s;
  roughC.height = s;
  const rCtx = roughC.getContext("2d")!;

  const bumpC = document.createElement("canvas");
  bumpC.width = s;
  bumpC.height = s;
  const nCtx = bumpC.getContext("2d")!;

  bCtx.fillStyle = "#141820";
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#8a8a8a"; // Damp matte asphalt default
  rCtx.fillRect(0, 0, s, s);
  nCtx.fillStyle = "#808080";
  nCtx.fillRect(0, 0, s, s);

  // Tarmac micro-aggregate noise
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const v = 14 + Math.floor(Math.random() * 24);
    bCtx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    bCtx.fillRect(x, y, 2, 2);

    const nv = 95 + Math.floor(Math.random() * 65);
    nCtx.fillStyle = `rgb(${nv},${nv},${nv})`;
    nCtx.fillRect(x, y, 2, 2);
  }

  // Realistic Glossy Rain Puddles + Tire Wear Tracks (dark roughness values = mirror reflection!)
  for (let p = 0; p < 18; p++) {
    const px = 60 + Math.random() * (s - 120);
    const py = Math.random() * s;
    const rx = 18 + Math.random() * 44;
    const ry = 26 + Math.random() * 68;
    const rGrad = rCtx.createRadialGradient(px, py, 4, px, py, Math.max(rx, ry));
    rGrad.addColorStop(0, "rgba(10, 10, 10, 0.96)");
    rGrad.addColorStop(0.6, "rgba(35, 35, 35, 0.85)");
    rGrad.addColorStop(1, "rgba(138, 138, 138, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.ellipse(px, py, rx, ry, Math.random() * 0.6, 0, Math.PI * 2);
    rCtx.fill();

    // Flatten tarmac bump inside water puddle so reflection looks liquid smooth
    nCtx.fillStyle = "rgba(128, 128, 128, 0.72)";
    nCtx.beginPath();
    nCtx.ellipse(px, py, rx * 0.75, ry * 0.75, 0, 0, Math.PI * 2);
    nCtx.fill();
  }

  // Concrete sidewalks & curbs
  bCtx.fillStyle = "#262d3a";
  bCtx.fillRect(0, 0, 44, s);
  bCtx.fillRect(s - 44, 0, 44, s);
  rCtx.fillStyle = "#a8a8a8";
  rCtx.fillRect(0, 0, 44, s);
  rCtx.fillRect(s - 44, 0, 44, s);

  // Double yellow traffic divider (slightly weathered)
  bCtx.fillStyle = "rgba(217, 155, 22, 0.88)";
  bCtx.fillRect(250, 0, 4, s);
  bCtx.fillRect(258, 0, 4, s);

  // Dashed lane lines
  bCtx.fillStyle = "rgba(226, 232, 240, 0.72)";
  for (let y = 18; y < s; y += 64) {
    bCtx.fillRect(150, y, 5, 30);
    bCtx.fillRect(357, y, 5, 30);
  }

  // Zebra pedestrian crosswalk
  bCtx.fillStyle = "rgba(226, 232, 240, 0.76)";
  for (let x = 62; x < s - 64; x += 28) {
    bCtx.fillRect(x, 12, 15, 26);
  }

  const wrap = (canvas: HTMLCanvasElement, color: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 24);
    tex.anisotropy = 8;
    if (color) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const map = wrap(baseC, true);
  const roughnessMap = wrap(roughC, false);
  const bumpMap = wrap(bumpC, false);

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates high-detail carbon-weave & muscle-striation PBR suit textures for Spider-Man, Symbiote & Venom.
 */
export function createTacticalSuitPBR(variant: "classic" | "symbiote" | "venom"): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const s = 512;
  const colC = document.createElement("canvas");
  colC.width = s;
  colC.height = s;
  const ctx = colC.getContext("2d")!;

  const bumpC = document.createElement("canvas");
  bumpC.width = s;
  bumpC.height = s;
  const bCtx = bumpC.getContext("2d")!;

  if (variant === "classic") {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, "#b91c1c");
    grad.addColorStop(0.65, "#991b1b");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  } else if (variant === "symbiote") {
    ctx.fillStyle = "#0a0a0f";
    ctx.fillRect(0, 0, s, s);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, "#050508");
    grad.addColorStop(1, "#161224");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  }

  // Micro Carbon-Hex Fabric Weave on bumpMap
  bCtx.fillStyle = "#767676";
  bCtx.fillRect(0, 0, s, s);
  bCtx.strokeStyle = variant === "classic" ? "#989898" : "#8c8c8c";
  bCtx.lineWidth = 1.5;
  for (let y = 0; y < s; y += 8) {
    for (let x = 0; x < s; x += 8) {
      bCtx.strokeRect(x + ((y / 8) % 2) * 4, y, 6, 6);
    }
  }

  if (variant === "classic") {
    // Crisp dark architectural webbing seams
    ctx.strokeStyle = "rgba(10, 12, 18, 0.72)";
    ctx.lineWidth = 2.5;
    bCtx.strokeStyle = "#ffffff";
    bCtx.lineWidth = 2.5;
    for (let x = 0; x <= s; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, s * 0.72);
      ctx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, s * 0.72);
      bCtx.stroke();
    }
    for (let y = 0; y <= s * 0.72; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(s / 2, y + 12, s, y);
      ctx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.quadraticCurveTo(s / 2, y + 12, s, y);
      bCtx.stroke();
    }
  } else {
    // Organic bio-striation tendrils
    bCtx.strokeStyle = "#bdbdbd";
    bCtx.lineWidth = 3;
    ctx.strokeStyle = variant === "venom" ? "rgba(139, 92, 246, 0.22)" : "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const startX = (i / 24) * s;
      bCtx.beginPath();
      bCtx.moveTo(startX, 0);
      bCtx.bezierCurveTo(startX + 18, s * 0.35, startX - 18, s * 0.7, startX, s);
      bCtx.stroke();
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.bezierCurveTo(startX + 18, s * 0.35, startX - 18, s * 0.7, startX, s);
      ctx.stroke();
    }
  }

  // Chest Spider Emblem
  const emblemColor = variant === "classic" ? "#05070c" : "#f8fafc";
  ctx.fillStyle = emblemColor;
  ctx.strokeStyle = emblemColor;
  ctx.lineWidth = variant === "venom" ? 10 : 6;
  ctx.beginPath();
  ctx.ellipse(s / 2, s * 0.38, variant === "venom" ? 28 : 16, variant === "venom" ? 44 : 26, 0, 0, Math.PI * 2);
  ctx.fill();
  [-1, 1].forEach((dir) => {
    for (let leg = 0; leg < 4; leg++) {
      ctx.beginPath();
      ctx.moveTo(s / 2, s * 0.36 + (leg - 1.5) * 10);
      ctx.lineTo(s / 2 + dir * (variant === "venom" ? 86 : 48), s * 0.24 + leg * 36);
      ctx.lineTo(s / 2 + dir * (variant === "venom" ? 115 : 64), s * 0.32 + leg * 42);
      ctx.stroke();
    }
  });

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}
