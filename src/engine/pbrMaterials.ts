import * as THREE from "three";

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Converts a grayscale height canvas into a true tangent-space RGB Normal Map (NoColorSpace).
 */
function heightToNormalMap(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext("2d")!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const normC = document.createElement("canvas");
  normC.width = w;
  normC.height = h;
  const nCtx = normC.getContext("2d")!;
  const outImg = nCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hD = sample(x, y - 1);
      const hU = sample(x, y + 1);
      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const len = Math.hypot(dx, dy, 1);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  nCtx.putImageData(outImg, 0, 0);
  const tex = new THREE.CanvasTexture(normC);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export type TowerStyle = "cobalt-glass" | "bronze-steel" | "obsidian-granite";

/**
 * Generates realistic architectural skyscraper facades with real Sobel tangent-space normal maps.
 */
export function createSkyscraperFacadePBR(style: TowerStyle): PBRMapSet {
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

  const heightC = document.createElement("canvas");
  heightC.width = w;
  heightC.height = h;
  const hCtx = heightC.getContext("2d")!;

  const emC = document.createElement("canvas");
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext("2d")!;

  const frameColor =
    style === "cobalt-glass" ? "#151d2b" : style === "bronze-steel" ? "#26211d" : "#0e1118";
  const glassTop =
    style === "cobalt-glass" ? "#0d223c" : style === "bronze-steel" ? "#1e1b18" : "#0b1322";
  const glassBot =
    style === "cobalt-glass" ? "#153254" : style === "bronze-steel" ? "#2b2520" : "#121b2d";

  bCtx.fillStyle = frameColor;
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = style === "obsidian-granite" ? "#989898" : "#6c6c6c";
  rCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = "#e8e8e8"; // Structural mullions proud of glass
  hCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  const cols = style === "obsidian-granite" ? 8 : 10;
  const rows = style === "bronze-steel" ? 28 : 32;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    // Structural spandrel mechanical/floor band every floor
    const spandrelH = r % 8 === 0 ? 10 : 6;
    bCtx.fillStyle = style === "bronze-steel" ? "#2f2924" : "#101622";
    bCtx.fillRect(0, r * ch, w, spandrelH);
    hCtx.fillStyle = "#ffffff";
    hCtx.fillRect(0, r * ch, w, spandrelH);

    // Occasional occupied office floors vs dark vacant stories
    const floorLitRate = r % 6 === 0 ? 0.58 : Math.random() > 0.35 ? 0.28 : 0.05;

    for (let c = 0; c < cols; c++) {
      const padX = style === "obsidian-granite" ? 6 : 3;
      const px = c * cw + padX;
      const py = r * ch + spandrelH + 1;
      const pw = cw - padX * 2;
      const ph = ch - spandrelH - 4;

      const grad = bCtx.createLinearGradient(px, py, px, py + ph);
      grad.addColorStop(0, glassTop);
      grad.addColorStop(0.55, glassBot);
      grad.addColorStop(1, glassTop);
      bCtx.fillStyle = grad;
      bCtx.fillRect(px, py, pw, ph);

      // Architectural mirror glass low roughness
      rCtx.fillStyle = "#0e0e0e";
      rCtx.fillRect(px, py, pw, ph);

      // Recessed pane depth
      hCtx.fillStyle = "#3a3a3a";
      hCtx.fillRect(px, py, pw, ph);

      // Subtle architectural blinds inside windows
      if (Math.random() > 0.4) {
        const drop = ph * (0.2 + Math.random() * 0.45);
        bCtx.fillStyle = "rgba(25, 35, 50, 0.45)";
        bCtx.fillRect(px, py, pw, drop);
      }

      // Realistic warm interior ceiling illumination (subtle luminance, NO harsh neon blocks!)
      if (Math.random() < floorLitRate) {
        const emGrad = eCtx.createLinearGradient(px, py, px, py + ph);
        const warm = Math.random() < 0.78;
        if (warm) {
          emGrad.addColorStop(0, "rgba(255, 226, 180, 0.72)");
          emGrad.addColorStop(0.5, "rgba(218, 174, 118, 0.36)");
          emGrad.addColorStop(1, "rgba(65, 48, 30, 0.08)");
        } else {
          emGrad.addColorStop(0, "rgba(210, 232, 255, 0.62)");
          emGrad.addColorStop(0.55, "rgba(130, 175, 225, 0.25)");
          emGrad.addColorStop(1, "rgba(30, 50, 80, 0.05)");
        }
        eCtx.fillStyle = emGrad;
        eCtx.fillRect(px, py + 2, pw, ph - 3);
      }
    }
  }

  const wrap = (c: HTMLCanvasElement, color: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  const map = wrap(baseC, true);
  const roughnessMap = wrap(roughC, false);
  const normalMap = heightToNormalMap(heightC, 2.2);
  const emissiveMap = wrap(emC, true);

  return {
    map,
    roughnessMap,
    normalMap,
    emissiveMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      normalMap.dispose();
      emissiveMap.dispose();
    },
  };
}

/**
 * Generates warm lit retail street-level storefronts (cafes, lobbies, awnings) lining avenues.
 */
export function createStorefrontStripTex(): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 128;
  const baseC = document.createElement("canvas");
  baseC.width = w;
  baseC.height = h;
  const ctx = baseC.getContext("2d")!;

  const emC = document.createElement("canvas");
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext("2d")!;

  ctx.fillStyle = "#161b24";
  ctx.fillRect(0, 0, w, h);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 6; i++) {
    const x = i * 85 + 6;
    const grad = ctx.createLinearGradient(x, 24, x, 118);
    grad.addColorStop(0, "#7c4a21");
    grad.addColorStop(1, "#332215");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 24, 72, 92);

    const eGrad = eCtx.createLinearGradient(x, 24, x, 118);
    eGrad.addColorStop(0, i % 3 === 0 ? "rgba(186, 230, 253, 0.72)" : "rgba(254, 215, 170, 0.85)");
    eGrad.addColorStop(1, "rgba(120, 75, 40, 0.2)");
    eCtx.fillStyle = eGrad;
    eCtx.fillRect(x + 3, 28, 66, 84);
  }

  const map = new THREE.CanvasTexture(baseC);
  map.wrapS = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emC);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

/**
 * Generates wet rain-puddled asphalt road with Sobel RGB normalMap & puddle mirror roughnessMap.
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

  const heightC = document.createElement("canvas");
  heightC.width = s;
  heightC.height = s;
  const hCtx = heightC.getContext("2d")!;

  bCtx.fillStyle = "#11151d";
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#7c7c7c";
  rCtx.fillRect(0, 0, s, s);
  hCtx.fillStyle = "#808080";
  hCtx.fillRect(0, 0, s, s);

  // Fine mineral asphalt tarmac grain
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const v = 13 + Math.floor(Math.random() * 20);
    bCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    bCtx.fillRect(x, y, 2, 2);

    const hv = 85 + Math.floor(Math.random() * 85);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, 2, 2);
  }

  // Realistic Glossy Rain Puddles + Tire Wear Bands
  for (let p = 0; p < 22; p++) {
    const px = 56 + Math.random() * (s - 112);
    const py = Math.random() * s;
    const rx = 20 + Math.random() * 48;
    const ry = 28 + Math.random() * 75;
    const rGrad = rCtx.createRadialGradient(px, py, 4, px, py, Math.max(rx, ry));
    rGrad.addColorStop(0, "rgba(8, 8, 8, 0.98)");
    rGrad.addColorStop(0.6, "rgba(28, 28, 28, 0.85)");
    rGrad.addColorStop(1, "rgba(124, 124, 124, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.ellipse(px, py, rx, ry, Math.random() * 0.5, 0, Math.PI * 2);
    rCtx.fill();

    // Smooth liquid reflection puddle interior
    hCtx.fillStyle = "rgba(128, 128, 128, 0.8)";
    hCtx.beginPath();
    hCtx.ellipse(px, py, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Granite sidewalk curbs
  bCtx.fillStyle = "#222936";
  bCtx.fillRect(0, 0, 44, s);
  bCtx.fillRect(s - 44, 0, 44, s);
  rCtx.fillStyle = "#a2a2a2";
  rCtx.fillRect(0, 0, 44, s);
  rCtx.fillRect(s - 44, 0, 44, s);

  // Double Yellow Center Divider + Dashed Lanes + Zebra Crosswalk
  bCtx.fillStyle = "rgba(212, 152, 22, 0.88)";
  bCtx.fillRect(250, 0, 4, s);
  bCtx.fillRect(258, 0, 4, s);

  bCtx.fillStyle = "rgba(226, 232, 240, 0.74)";
  for (let y = 18; y < s; y += 64) {
    bCtx.fillRect(150, y, 5, 30);
    bCtx.fillRect(357, y, 5, 30);
  }
  for (let x = 62; x < s - 64; x += 28) {
    bCtx.fillRect(x, 12, 15, 26);
  }

  const wrap = (c: HTMLCanvasElement, color: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 24);
    tex.anisotropy = 8;
    tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  const map = wrap(baseC, true);
  const roughnessMap = wrap(roughC, false);
  const normalMap = heightToNormalMap(heightC, 1.4, 1, 24);

  return {
    map,
    roughnessMap,
    normalMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      normalMap.dispose();
    },
  };
}

/**
 * Generates high-detail kevlar hex-weave & muscular normal maps for Spider-Man, Symbiote & Venom.
 */
export function createTacticalSuitPBR(variant: "classic" | "symbiote" | "venom"): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const s = 512;
  const colC = document.createElement("canvas");
  colC.width = s;
  colC.height = s;
  const ctx = colC.getContext("2d")!;

  const heightC = document.createElement("canvas");
  heightC.width = s;
  heightC.height = s;
  const hCtx = heightC.getContext("2d")!;

  if (variant === "classic") {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, "#b91c1c");
    grad.addColorStop(0.65, "#991b1b");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  } else if (variant === "symbiote") {
    ctx.fillStyle = "#0a0b10";
    ctx.fillRect(0, 0, s, s);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, "#07070c");
    grad.addColorStop(1, "#18142a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  }

  hCtx.fillStyle = "#787878";
  hCtx.fillRect(0, 0, s, s);
  hCtx.strokeStyle = variant === "classic" ? "#9e9e9e" : "#8f8f8f";
  hCtx.lineWidth = 1.5;
  for (let y = 0; y < s; y += 8) {
    for (let x = 0; x < s; x += 8) {
      hCtx.strokeRect(x + ((y / 8) % 2) * 4, y, 6, 6);
    }
  }

  if (variant === "classic") {
    ctx.strokeStyle = "rgba(10, 12, 18, 0.72)";
    ctx.lineWidth = 2.5;
    hCtx.strokeStyle = "#ffffff";
    hCtx.lineWidth = 2.5;
    for (let x = 0; x <= s; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, s * 0.72);
      ctx.stroke();
      hCtx.beginPath();
      hCtx.moveTo(x, 0);
      hCtx.lineTo(x, s * 0.72);
      hCtx.stroke();
    }
    for (let y = 0; y <= s * 0.72; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(s / 2, y + 12, s, y);
      ctx.stroke();
      hCtx.beginPath();
      hCtx.moveTo(0, y);
      hCtx.quadraticCurveTo(s / 2, y + 12, s, y);
      hCtx.stroke();
    }
  } else {
    hCtx.strokeStyle = "#c0c0c0";
    hCtx.lineWidth = 3;
    ctx.strokeStyle = variant === "venom" ? "rgba(139, 92, 246, 0.2)" : "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const startX = (i / 24) * s;
      hCtx.beginPath();
      hCtx.moveTo(startX, 0);
      hCtx.bezierCurveTo(startX + 18, s * 0.35, startX - 18, s * 0.7, startX, s);
      hCtx.stroke();
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.bezierCurveTo(startX + 18, s * 0.35, startX - 18, s * 0.7, startX, s);
      ctx.stroke();
    }
  }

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
  const normalMap = heightToNormalMap(heightC, 1.8);
  return { map, normalMap };
}
