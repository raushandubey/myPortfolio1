import * as THREE from "three";

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
  alphaMap?: THREE.CanvasTexture;
  dispose: () => void;
}

export interface PhotographedPBRSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  dispose: () => void;
}

/**
 * Loads CC0 Poly Haven 1K photographed PBR textures cleanly with repeat wrapping & anisotropy.
 */
export function loadPhotographedPBR(
  baseName: "asphalt" | "concrete" | "pave",
  repeatX: number,
  repeatY: number
): PhotographedPBRSet {
  const loader = new THREE.TextureLoader();
  const setup = (url: string, isColor: boolean) => {
    const tex = loader.load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = 8;
    return tex;
  };
  const map = setup(`/assets/pbr/${baseName}_diff.jpg`, true);
  const normalMap = setup(`/assets/pbr/${baseName}_nor.jpg`, false);
  const roughnessMap = setup(`/assets/pbr/${baseName}_rough.jpg`, false);
  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Converts a grayscale height canvas into a tangent-space RGB Normal Map (NoColorSpace).
 */
export function heightToNormalMap(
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
 * Generates ultra-crisp 1024x1024 architectural skyscraper curtain walls with blinds, recessed spandrels & realistic room depth.
 */
export function createSkyscraperFacadePBR(style: TowerStyle): PBRMapSet {
  const w = 1024;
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
    style === "cobalt-glass" ? "#131a26" : style === "bronze-steel" ? "#241e19" : "#0b0f17";
  const glassTop =
    style === "cobalt-glass" ? "#0b1e34" : style === "bronze-steel" ? "#1b1713" : "#09111f";
  const glassBot =
    style === "cobalt-glass" ? "#163556" : style === "bronze-steel" ? "#2a231c" : "#131f33";

  bCtx.fillStyle = frameColor;
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = style === "obsidian-granite" ? "#989898" : "#646464";
  rCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = "#ececec";
  hCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  const cols = style === "obsidian-granite" ? 12 : 16;
  const rows = style === "bronze-steel" ? 30 : 34;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    const isMech = r % 9 === 0;
    const spandrelH = isMech ? 9 : 5;
    bCtx.fillStyle = style === "bronze-steel" ? "#2c251f" : "#0f1622";
    bCtx.fillRect(0, r * ch, w, spandrelH);
    hCtx.fillStyle = "#ffffff";
    hCtx.fillRect(0, r * ch, w, spandrelH);

    const floorLitRate = isMech ? 0.04 : r % 5 === 0 ? 0.56 : Math.random() > 0.3 ? 0.3 : 0.06;

    for (let c = 0; c < cols; c++) {
      const padX = style === "obsidian-granite" ? 6 : 3;
      const px = c * cw + padX;
      const py = r * ch + spandrelH + 1;
      const pw = cw - padX * 2;
      const ph = ch - spandrelH - 3;

      const grad = bCtx.createLinearGradient(px, py, px, py + ph);
      grad.addColorStop(0, glassTop);
      grad.addColorStop(0.55, glassBot);
      grad.addColorStop(1, glassTop);
      bCtx.fillStyle = grad;
      bCtx.fillRect(px, py, pw, ph);

      // Glossy exterior glazing
      rCtx.fillStyle = "#090909";
      rCtx.fillRect(px, py, pw, ph);

      // Recessed window bay normal relief
      hCtx.fillStyle = "#323232";
      hCtx.fillRect(px, py, pw, ph);

      // Venetian blinds / interior curtain silhouette
      if (Math.random() > 0.35) {
        const drop = ph * (0.2 + Math.random() * 0.48);
        bCtx.fillStyle = "rgba(18, 28, 42, 0.52)";
        bCtx.fillRect(px, py, pw, drop);
      }

      // Warm realistic interior ceiling fixture gradient (soft filmic temperature variation)
      if (!isMech && Math.random() < floorLitRate) {
        const emGrad = eCtx.createLinearGradient(px, py, px, py + ph);
        const warm = Math.random() < 0.74;
        if (warm) {
          emGrad.addColorStop(0, "rgba(255, 224, 174, 0.78)");
          emGrad.addColorStop(0.42, "rgba(220, 172, 112, 0.42)");
          emGrad.addColorStop(1, "rgba(75, 52, 28, 0.1)");
        } else {
          emGrad.addColorStop(0, "rgba(205, 232, 255, 0.64)");
          emGrad.addColorStop(0.48, "rgba(120, 172, 226, 0.28)");
          emGrad.addColorStop(1, "rgba(25, 42, 70, 0.06)");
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
  const normalMap = heightToNormalMap(heightC, 2.4);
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
 * Generates high-contrast illuminated street-level storefronts (glass display bays & warm cafe lighting).
 */
export function createStorefrontStripTex(): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const w = 1024;
  const h = 128;
  const baseC = document.createElement("canvas");
  baseC.width = w;
  baseC.height = h;
  const ctx = baseC.getContext("2d")!;

  const emC = document.createElement("canvas");
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext("2d")!;

  ctx.fillStyle = "#11151d";
  ctx.fillRect(0, 0, w, h);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 10; i++) {
    const x = i * 102 + 8;
    const grad = ctx.createLinearGradient(x, 18, x, 120);
    grad.addColorStop(0, i % 4 === 0 ? "#1e3a5f" : "#6e421d");
    grad.addColorStop(1, "#1e1610");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 18, 86, 102);

    const eGrad = eCtx.createLinearGradient(x, 18, x, 120);
    eGrad.addColorStop(0, i % 4 === 0 ? "rgba(186, 230, 253, 0.78)" : "rgba(254, 215, 170, 0.88)");
    eGrad.addColorStop(1, "rgba(110, 68, 32, 0.22)");
    eCtx.fillStyle = eGrad;
    eCtx.fillRect(x + 3, 22, 80, 94);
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
 * Generates wet asphalt road striping & rain puddle alpha cutout mask over real planar Reflector.
 */
export function createWetAsphaltOverlay(): {
  alphaMap: THREE.CanvasTexture;
  markingMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const s = 512;
  const alphaC = document.createElement("canvas");
  alphaC.width = s;
  alphaC.height = s;
  const aCtx = alphaC.getContext("2d")!;

  const markC = document.createElement("canvas");
  markC.width = s;
  markC.height = s;
  const mCtx = markC.getContext("2d")!;

  const roughC = document.createElement("canvas");
  roughC.width = s;
  roughC.height = s;
  const rCtx = roughC.getContext("2d")!;

  // Solid damp asphalt baseline (darker alphaMask only in crisp scattered rain puddles so road stays rich black!)
  aCtx.fillStyle = "#e4e4e4";
  aCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#a8a8a8";
  rCtx.fillRect(0, 0, s, s);

  mCtx.fillStyle = "#11141b";
  mCtx.fillRect(0, 0, s, s);

  // Subtle weathered tire wear grooves
  rCtx.fillStyle = "rgba(80, 80, 80, 0.55)";
  [105, 195, 315, 405].forEach((tx) => {
    rCtx.fillRect(tx - 16, 0, 32, s);
  });

  // Focused dark reflective rain puddles (sharp contrast between coarse dark asphalt & glassy puddle mirrors)
  for (let p = 0; p < 14; p++) {
    const px = 48 + Math.random() * (s - 96);
    const py = Math.random() * s;
    const rx = 18 + Math.random() * 34;
    const ry = 28 + Math.random() * 62;

    const aGrad = aCtx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
    aGrad.addColorStop(0, "rgba(72, 72, 72, 0.92)");
    aGrad.addColorStop(0.5, "rgba(128, 128, 128, 0.72)");
    aGrad.addColorStop(1, "rgba(228, 228, 228, 0)");
    aCtx.fillStyle = aGrad;
    aCtx.beginPath();
    aCtx.ellipse(px, py, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
    aCtx.fill();

    const rGrad = rCtx.createRadialGradient(px, py, 4, px, py, Math.max(rx, ry));
    rGrad.addColorStop(0, "rgba(10, 10, 10, 0.96)");
    rGrad.addColorStop(0.65, "rgba(38, 38, 38, 0.7)");
    rGrad.addColorStop(1, "rgba(158, 158, 158, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Painted double amber lane edge & white dashed dividers (high opacity = solid painted paint)
  mCtx.fillStyle = "rgba(218, 156, 28, 0.85)";
  mCtx.fillRect(249, 0, 5, s);
  mCtx.fillRect(258, 0, 5, s);
  aCtx.fillStyle = "#e8e8e8";
  aCtx.fillRect(248, 0, 16, s);

  mCtx.fillStyle = "rgba(226, 232, 240, 0.72)";
  for (let y = 16; y < s; y += 64) {
    mCtx.fillRect(142, y, 5, 28);
    mCtx.fillRect(365, y, 5, 28);
  }

  const wrap = (c: HTMLCanvasElement, color: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 22);
    tex.anisotropy = 8;
    tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  const alphaMap = wrap(alphaC, false);
  const markingMap = wrap(markC, true);
  const roughnessMap = wrap(roughC, false);

  return {
    alphaMap,
    markingMap,
    roughnessMap,
    dispose: () => {
      alphaMap.dispose();
      markingMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates radial sunset optical flare sprite for realistic Lensflare.
 */
export function createOpticalFlareTexture(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, "rgba(255, 248, 230, 0.95)");
  grad.addColorStop(0.22, "rgba(253, 186, 116, 0.45)");
  grad.addColorStop(0.55, "rgba(244, 114, 182, 0.14)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates fine tactical carbon-kevlar woven fabric PBR maps for Spider-Man, Symbiote & Venom.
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
    grad.addColorStop(0.62, "#991b1b");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  } else if (variant === "symbiote") {
    ctx.fillStyle = "#090a0f";
    ctx.fillRect(0, 0, s, s);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, "#05060a");
    grad.addColorStop(1, "#130f22");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  }

  // Micro-hex tactical kevlar weave (crisp high-frequency cloth normal relief)
  hCtx.fillStyle = "#767676";
  hCtx.fillRect(0, 0, s, s);
  hCtx.strokeStyle = variant === "classic" ? "#989898" : "#929292";
  hCtx.lineWidth = 1;
  for (let y = 0; y < s; y += 6) {
    for (let x = 0; x < s; x += 6) {
      hCtx.strokeRect(x + ((y / 6) % 2) * 3, y, 4.5, 4.5);
    }
  }

  if (variant === "classic") {
    ctx.strokeStyle = "rgba(8, 10, 16, 0.55)";
    ctx.lineWidth = 1.6;
    hCtx.strokeStyle = "#d8d8d8";
    hCtx.lineWidth = 1.8;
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
      ctx.quadraticCurveTo(s / 2, y + 10, s, y);
      ctx.stroke();
      hCtx.beginPath();
      hCtx.moveTo(0, y);
      hCtx.quadraticCurveTo(s / 2, y + 10, s, y);
      hCtx.stroke();
    }
  } else {
    hCtx.strokeStyle = "#c4c4c4";
    hCtx.lineWidth = 2.6;
    ctx.strokeStyle = variant === "venom" ? "rgba(139, 92, 246, 0.22)" : "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 26; i++) {
      const startX = (i / 26) * s;
      hCtx.beginPath();
      hCtx.moveTo(startX, 0);
      hCtx.bezierCurveTo(startX + 14, s * 0.35, startX - 14, s * 0.7, startX, s);
      hCtx.stroke();
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.bezierCurveTo(startX + 14, s * 0.35, startX - 14, s * 0.7, startX, s);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colC);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const normalMap = heightToNormalMap(heightC, 1.5);
  return { map, normalMap };
}
