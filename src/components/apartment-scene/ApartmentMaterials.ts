import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { LightingMode } from "@/types/realestate";

export interface ApartmentMaterialLibrary {
  textures: THREE.Texture[];
  // Shared exterior structural & detail materials
  darkMetalFrame: THREE.MeshStandardMaterial;
  handrailMetal: THREE.MeshStandardMaterial;
  plinthConcrete: THREE.MeshStandardMaterial;
  glassWindow: THREE.MeshPhysicalMaterial;
  glassBalustrade: THREE.MeshPhysicalMaterial;
  glassCanopy: THREE.MeshPhysicalMaterial;
  // Interior cutaway & room realism materials
  interiorWall: THREE.MeshStandardMaterial;
  interiorAccentWall: THREE.MeshStandardMaterial;
  interiorFloorWood: THREE.MeshStandardMaterial;
  interiorTileFloor: THREE.MeshStandardMaterial;
  interiorFurniture: THREE.MeshStandardMaterial;
  interiorLinen: THREE.MeshStandardMaterial;
  interiorCabinet: THREE.MeshStandardMaterial;
  interiorRug: THREE.MeshStandardMaterial;
  interiorLightCeiling: THREE.MeshStandardMaterial;
  interiorWarmGlow: THREE.MeshStandardMaterial;
  roofMembrane: THREE.MeshStandardMaterial;
  roofCoping: THREE.MeshStandardMaterial;
  planterSoil: THREE.MeshStandardMaterial;
  planterPot: THREE.MeshStandardMaterial;
  // Environment & landscaping materials
  asphalt: THREE.MeshStandardMaterial;
  curbStone: THREE.MeshStandardMaterial;
  sidewalkPaver: THREE.MeshStandardMaterial;
  courtyardPaver: THREE.MeshStandardMaterial;
  roadMarking: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  foliagePrimary: THREE.MeshStandardMaterial;
  foliageSecondary: THREE.MeshStandardMaterial;
  foliageAccent: THREE.MeshStandardMaterial;
  shrubFoliage: THREE.MeshStandardMaterial;
  benchWood: THREE.MeshStandardMaterial;
  streetLampBulb: THREE.MeshStandardMaterial;
  // Interactive selection/hover highlight materials
  hoverOverlay: THREE.MeshBasicMaterial;
  selectedOverlay: THREE.MeshBasicMaterial;
  availableHitTint: THREE.MeshBasicMaterial;
  // Per-floor & per-building material sets (for floor isolation & occlusion fading)
  createFloorMaterialSet: (
    tone: "sand" | "limestone" | "warm-concrete"
  ) => {
    facade: THREE.MeshStandardMaterial;
    slabBand: THREE.MeshStandardMaterial;
    balconySlab: THREE.MeshStandardMaterial;
    sill: THREE.MeshStandardMaterial;
    all: THREE.Material[];
  };
  createBuildingShellMaterialSet: () => {
    plinth: THREE.MeshStandardMaterial;
    roofMembrane: THREE.MeshStandardMaterial;
    roofCoping: THREE.MeshStandardMaterial;
    all: THREE.Material[];
  };
  updateLightingLook: (mode: LightingMode) => void;
  dispose: () => void;
}

function createProceduralNoiseTexture(
  baseHex: string,
  variance: number,
  size = 256,
  repeat = 4,
  streakVertical = false,
  isLinearData = false
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const base = new THREE.Color(baseHex);
  const r0 = Math.round(base.r * 255);
  const g0 = Math.round(base.g * 255);
  const b0 = Math.round(base.b * 255);

  const img = ctx.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const rowJitter = streakVertical ? (rand() - 0.5) * variance * 0.45 : 0;
    for (let x = 0; x < size; x++) {
      const n = (rand() - 0.5) * variance + rowJitter;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.max(0, Math.min(255, r0 + n));
      img.data[idx + 1] = Math.max(0, Math.min(255, g0 + n));
      img.data[idx + 2] = Math.max(0, Math.min(255, b0 + n));
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  if (streakVertical) {
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 64) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isLinearData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  return tex;
}

function createWoodPlankTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#8a6847";
  ctx.fillRect(0, 0, size, size);

  let seed = 771;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const plankH = 24;
  for (let y = 0; y < size; y += plankH) {
    const shade = Math.round((rand() - 0.5) * 18);
    ctx.fillStyle = `rgb(${138 + shade}, ${104 + Math.round(shade * 0.8)}, ${71 + Math.round(shade * 0.6)})`;
    ctx.fillRect(0, y + 1, size, plankH - 1);
    ctx.fillStyle = "rgba(35, 22, 12, 0.25)";
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPaverGridTexture(baseHex: string, groutHex: string, repeat = 14): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const step = 32;
  for (let y = 0; y < size; y += step) {
    const offset = (y / step) % 2 === 0 ? 0 : step / 2;
    for (let x = -step; x < size + step; x += step) {
      const shade = Math.round((rand() - 0.5) * 14);
      ctx.fillStyle = `rgba(${128 + shade}, ${128 + shade}, ${125 + shade}, 0.14)`;
      ctx.fillRect(x + offset + 1, y + 1, step - 2, step - 2);
    }
  }

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 1.5;
  for (let y = 0; y <= size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let y = 0; y < size; y += step) {
    const offset = (y / step) % 2 === 0 ? 0 : step / 2;
    for (let x = 0; x <= size + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + offset, y);
      ctx.lineTo(x + offset, y + step);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createApartmentMaterialLibrary(): ApartmentMaterialLibrary {
  const textures: THREE.Texture[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const registerMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  const plasterTexSand = createProceduralNoiseTexture("#dcd5c7", 15, 256, 4);
  const plasterTexLimestone = createProceduralNoiseTexture("#d2cec4", 15, 256, 4);
  const plasterTexConcrete = createProceduralNoiseTexture("#c5c2ba", 20, 256, 3, true);
  const plasterBump = createProceduralNoiseTexture("#808080", 38, 256, 5, false, true);
  const plinthTex = createProceduralNoiseTexture("#6e6b66", 20, 256, 4, true);
  const asphaltTex = createProceduralNoiseTexture("#26282d", 18, 256, 12);
  const grassTex = createProceduralNoiseTexture("#3d5c35", 22, 256, 14);
  const courtyardTex = createPaverGridTexture("#a7a197", "rgba(45,45,45,0.22)", 14);
  const sidewalkTex = createPaverGridTexture("#b7b3ab", "rgba(40,40,40,0.18)", 14);
  const woodFloorTex = createWoodPlankTexture();
  const interiorTileTex = createPaverGridTexture("#cbc6bc", "rgba(65,65,65,0.18)", 5);

  textures.push(
    plasterTexSand,
    plasterTexLimestone,
    plasterTexConcrete,
    plasterBump,
    plinthTex,
    asphaltTex,
    grassTex,
    courtyardTex,
    sidewalkTex,
    woodFloorTex,
    interiorTileTex
  );

  const darkMetalFrame = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x22262b,
      roughness: 0.34,
      metalness: 0.8
    })
  );

  const handrailMetal = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x2e333a,
      roughness: 0.28,
      metalness: 0.86
    })
  );

  const plinthConcrete = registerMat(
    new THREE.MeshStandardMaterial({
      map: plinthTex,
      bumpMap: plasterBump,
      bumpScale: 0.015,
      roughness: 0.86,
      metalness: 0.04
    })
  );

  const glassWindow = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4e7f5,
      roughness: 0.06,
      metalness: 0.05,
      ior: 1.52,
      reflectivity: 0.92,
      envMapIntensity: 1.45,
      transparent: true,
      opacity: 0.42
    })
  );

  const glassBalustrade = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xddecf4,
      roughness: 0.12,
      metalness: 0.04,
      ior: 1.5,
      reflectivity: 0.88,
      envMapIntensity: 1.25,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide
    })
  );

  const glassCanopy = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc5dbe8,
      roughness: 0.09,
      metalness: 0.08,
      envMapIntensity: 1.3,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide
    })
  );

  // Realistic toned interior finishes (not washed-out white in daylight)
  const interiorWall = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8d3c8,
      roughness: 0.86,
      metalness: 0.0
    })
  );

  const interiorAccentWall = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xbeb7aa,
      roughness: 0.84,
      metalness: 0.02
    })
  );

  const interiorFloorWood = registerMat(
    new THREE.MeshStandardMaterial({
      map: woodFloorTex,
      roughness: 0.62,
      metalness: 0.04
    })
  );

  const interiorTileFloor = registerMat(
    new THREE.MeshStandardMaterial({
      map: interiorTileTex,
      roughness: 0.72,
      metalness: 0.04
    })
  );

  const interiorFurniture = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x45464a,
      roughness: 0.78,
      metalness: 0.05
    })
  );

  const interiorLinen = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6e0d5,
      roughness: 0.9,
      metalness: 0.0
    })
  );

  const interiorCabinet = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c574f,
      roughness: 0.62,
      metalness: 0.08
    })
  );

  const interiorRug = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x8d8272,
      roughness: 0.95,
      metalness: 0.0
    })
  );

  const interiorLightCeiling = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7efe0,
      emissive: 0xffbf6b,
      emissiveIntensity: 0.08,
      roughness: 0.5
    })
  );

  const interiorWarmGlow = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe4b8,
      emissive: 0xffb357,
      emissiveIntensity: 0.05,
      roughness: 0.6
    })
  );

  const roofMembrane = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x5a5955,
      bumpMap: plasterBump,
      bumpScale: 0.015,
      roughness: 0.92,
      metalness: 0.04
    })
  );

  const roofCoping = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x33373d,
      roughness: 0.4,
      metalness: 0.72
    })
  );

  const planterSoil = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x3c2e22,
      roughness: 0.95
    })
  );

  const planterPot = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x67645e,
      roughness: 0.82
    })
  );

  const asphalt = registerMat(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      bumpMap: plasterBump,
      bumpScale: 0.02,
      roughness: 0.88,
      metalness: 0.04
    })
  );

  const curbStone = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b978f,
      roughness: 0.85
    })
  );

  const sidewalkPaver = registerMat(
    new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      roughness: 0.86
    })
  );

  const courtyardPaver = registerMat(
    new THREE.MeshStandardMaterial({
      map: courtyardTex,
      bumpMap: plasterBump,
      bumpScale: 0.01,
      roughness: 0.82
    })
  );

  const roadMarking = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e0d8,
      roughness: 0.75
    })
  );

  const grass = registerMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.94,
      metalness: 0.0
    })
  );

  const bark = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b3929,
      bumpMap: plasterBump,
      bumpScale: 0.03,
      roughness: 0.94
    })
  );

  const foliagePrimary = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x3f6134,
      roughness: 0.86
    })
  );

  const foliageSecondary = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x52753f,
      roughness: 0.84
    })
  );

  const foliageAccent = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f4d2b,
      roughness: 0.88
    })
  );

  const shrubFoliage = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x395830,
      roughness: 0.88
    })
  );

  const benchWood = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0x8b623f,
      roughness: 0.72
    })
  );

  const streetLampBulb = registerMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffd280,
      emissiveIntensity: 0.15,
      roughness: 0.3
    })
  );

  const hoverOverlay = registerMat(
    new THREE.MeshBasicMaterial({
      color: 0xf6d58e,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    })
  );

  const selectedOverlay = registerMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.3,
      depthWrite: false
    })
  );

  const availableHitTint = registerMat(
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    })
  );

  const createFloorMaterialSet = (tone: "sand" | "limestone" | "warm-concrete") => {
    const facadeMap =
      tone === "sand"
        ? plasterTexSand
        : tone === "limestone"
          ? plasterTexLimestone
          : plasterTexConcrete;

    const facade = registerMat(
      new THREE.MeshStandardMaterial({
        map: facadeMap,
        bumpMap: plasterBump,
        bumpScale: 0.012,
        roughness: 0.84,
        metalness: 0.02
      })
    );

    const slabBand = registerMat(
      new THREE.MeshStandardMaterial({
        color: tone === "warm-concrete" ? 0xb3aea3 : 0xc5beb1,
        roughness: 0.78,
        metalness: 0.04
      })
    );

    const balconySlab = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xb9b4aa,
        roughness: 0.8,
        metalness: 0.04
      })
    );

    const sill = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x45494e,
        roughness: 0.45,
        metalness: 0.65
      })
    );

    return {
      facade,
      slabBand,
      balconySlab,
      sill,
      all: [facade, slabBand, balconySlab, sill]
    };
  };

  const createBuildingShellMaterialSet = () => {
    const plinth = registerMat(plinthConcrete.clone());
    const rm = registerMat(roofMembrane.clone());
    const rc = registerMat(roofCoping.clone());
    return {
      plinth,
      roofMembrane: rm,
      roofCoping: rc,
      all: [plinth, rm, rc]
    };
  };

  const updateLightingLook = (mode: LightingMode) => {
    if (mode === "night") {
      interiorLightCeiling.emissiveIntensity = 2.6;
      interiorWarmGlow.emissiveIntensity = 1.95;
      streetLampBulb.emissiveIntensity = 3.0;
      glassWindow.opacity = 0.25;
      glassWindow.envMapIntensity = 0.75;
    } else if (mode === "sunset") {
      interiorLightCeiling.emissiveIntensity = 1.25;
      interiorWarmGlow.emissiveIntensity = 0.9;
      streetLampBulb.emissiveIntensity = 1.3;
      glassWindow.opacity = 0.34;
      glassWindow.envMapIntensity = 1.2;
    } else {
      interiorLightCeiling.emissiveIntensity = 0.08;
      interiorWarmGlow.emissiveIntensity = 0.04;
      streetLampBulb.emissiveIntensity = 0.08;
      glassWindow.opacity = 0.42;
      glassWindow.envMapIntensity = 1.45;
    }
  };

  const dispose = () => {
    textures.forEach((t) => t.dispose());
    disposableMaterials.forEach((m) => m.dispose());
  };

  return {
    textures,
    darkMetalFrame,
    handrailMetal,
    plinthConcrete,
    glassWindow,
    glassBalustrade,
    glassCanopy,
    interiorWall,
    interiorAccentWall,
    interiorFloorWood,
    interiorTileFloor,
    interiorFurniture,
    interiorLinen,
    interiorCabinet,
    interiorRug,
    interiorLightCeiling,
    interiorWarmGlow,
    roofMembrane,
    roofCoping,
    planterSoil,
    planterPot,
    asphalt,
    curbStone,
    sidewalkPaver,
    courtyardPaver,
    roadMarking,
    grass,
    bark,
    foliagePrimary,
    foliageSecondary,
    foliageAccent,
    shrubFoliage,
    benchWood,
    streetLampBulb,
    hoverOverlay,
    selectedOverlay,
    availableHitTint,
    createFloorMaterialSet,
    createBuildingShellMaterialSet,
    updateLightingLook,
    dispose
  };
}

/**
 * Generates a procedural outdoor equirectangular HDR sky environment texture
 * (FloatType DataTexture -> PMREMGenerator) tailored to Day, Sunset, or Night,
 * or loads a locally hosted .hdr file from /env/ if supplied.
 */
export async function buildOutdoorSkyEnvironment(
  renderer: THREE.WebGLRenderer,
  mode: LightingMode,
  hdrPath?: string
): Promise<{ envMap: THREE.Texture; dispose: () => void }> {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  if (hdrPath && hdrPath.startsWith("/")) {
    try {
      const loader = new RGBELoader();
      const hdrTex = await loader.loadAsync(hdrPath);
      const rt = pmrem.fromEquirectangular(hdrTex);
      hdrTex.dispose();
      pmrem.dispose();
      return { envMap: rt.texture, dispose: () => rt.dispose() };
    } catch {
      // Fallback to procedural outdoor sky HDR below
    }
  }

  const width = 64;
  const height = 32;
  const data = new Float32Array(width * height * 4);

  const palettes: Record<
    LightingMode,
    {
      zenith: [number, number, number];
      horizon: [number, number, number];
      ground: [number, number, number];
      sunDir: [number, number, number];
      sunColor: [number, number, number];
      sunPower: number;
    }
  > = {
    day: {
      zenith: [0.32, 0.56, 0.92],
      horizon: [0.85, 0.91, 0.98],
      ground: [0.16, 0.2, 0.14],
      sunDir: [0.55, 0.68, 0.48],
      sunColor: [3.4, 3.1, 2.6],
      sunPower: 38
    },
    sunset: {
      zenith: [0.14, 0.16, 0.34],
      horizon: [1.15, 0.56, 0.32],
      ground: [0.1, 0.08, 0.09],
      sunDir: [-0.72, 0.28, 0.62],
      sunColor: [3.2, 1.5, 0.65],
      sunPower: 26
    },
    night: {
      zenith: [0.02, 0.035, 0.08],
      horizon: [0.07, 0.1, 0.17],
      ground: [0.02, 0.025, 0.03],
      sunDir: [0.4, 0.72, -0.55],
      sunColor: [0.32, 0.42, 0.68],
      sunPower: 18
    }
  };

  const p = palettes[mode];
  const sunVec = new THREE.Vector3(...p.sunDir).normalize();
  const dir = new THREE.Vector3();

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const phi = (1 - v) * Math.PI; // 0 = top (+Y), PI = bottom (-Y)
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const theta = u * Math.PI * 2;
      dir.set(sinPhi * Math.cos(theta), cosPhi, sinPhi * Math.sin(theta));

      let r = 0;
      let g = 0;
      let b = 0;

      if (cosPhi >= 0) {
        const t = Math.pow(1 - cosPhi, 2.2);
        r = p.zenith[0] * (1 - t) + p.horizon[0] * t;
        g = p.zenith[1] * (1 - t) + p.horizon[1] * t;
        b = p.zenith[2] * (1 - t) + p.horizon[2] * t;

        const sunDot = Math.max(0, dir.dot(sunVec));
        const halo = Math.pow(sunDot, p.sunPower);
        r += p.sunColor[0] * halo;
        g += p.sunColor[1] * halo;
        b += p.sunColor[2] * halo;
      } else {
        const gt = Math.min(1, Math.pow(-cosPhi, 0.65));
        r = p.horizon[0] * (1 - gt) + p.ground[0] * gt;
        g = p.horizon[1] * (1 - gt) + p.ground[1] * gt;
        b = p.horizon[2] * (1 - gt) + p.ground[2] * gt;
      }

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 1;
    }
  }

  const equirect = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.magFilter = THREE.LinearFilter;
  equirect.minFilter = THREE.LinearFilter;
  equirect.needsUpdate = true;

  const rt = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();

  return { envMap: rt.texture, dispose: () => rt.dispose() };
}
