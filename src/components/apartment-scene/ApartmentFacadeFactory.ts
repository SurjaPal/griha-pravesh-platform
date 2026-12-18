import * as THREE from "three";
import { ApartmentMaterialLibrary } from "./ApartmentMaterials";

export interface FacadeGeometryCache {
  unitBox: THREE.BoxGeometry;
  unitCylinder: THREE.CylinderGeometry;
  shrubCluster: THREE.IcosahedronGeometry;
  dispose: () => void;
}

export function createFacadeGeometryCache(): FacadeGeometryCache {
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 10);
  const shrubCluster = new THREE.IcosahedronGeometry(1, 1);
  return {
    unitBox,
    unitCylinder,
    shrubCluster,
    dispose: () => {
      unitBox.dispose();
      unitCylinder.dispose();
      shrubCluster.dispose();
    }
  };
}

function makeScaledBox(
  geo: THREE.BoxGeometry,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(Math.max(0.005, w), Math.max(0.005, h), Math.max(0.005, d));
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

export interface WindowAssemblyOptions {
  bayWidth: number;
  floorHeight: number;
  openingWidth: number;
  openingHeight: number;
  sillHeight: number;
  wallThickness: number;
  recessDepth: number;
  hasTransom?: boolean;
  includeInterior?: boolean;
}

/**
 * Constructs a true architectural wall bay with piers, spandrel, lintel,
 * deep recessed opening, dark aluminium frame, mullions, glazing, sill,
 * and optional interior room depth behind the glass.
 * Local origin: center X=0, floor Y=0, outer facade plane Z=0 (inward is -Z).
 */
export function createRecessedWindowBay(
  opts: WindowAssemblyOptions,
  mats: ApartmentMaterialLibrary,
  floorMats: {
    facade: THREE.Material;
    slabBand: THREE.Material;
    balconySlab: THREE.Material;
    sill: THREE.Material;
  },
  geos: FacadeGeometryCache
): THREE.Group {
  const group = new THREE.Group();
  const {
    bayWidth,
    floorHeight,
    openingWidth,
    openingHeight,
    sillHeight,
    wallThickness,
    recessDepth,
    hasTransom = true,
    includeInterior = true
  } = opts;

  const pierW = Math.max(0.25, (bayWidth - openingWidth) / 2);
  const wallCenterZ = -wallThickness / 2;

  // Left & Right structural wall piers
  group.add(
    makeScaledBox(
      geos.unitBox,
      floorMats.facade,
      pierW,
      floorHeight,
      wallThickness,
      -bayWidth / 2 + pierW / 2,
      floorHeight / 2,
      wallCenterZ
    )
  );
  group.add(
    makeScaledBox(
      geos.unitBox,
      floorMats.facade,
      pierW,
      floorHeight,
      wallThickness,
      bayWidth / 2 - pierW / 2,
      floorHeight / 2,
      wallCenterZ
    )
  );

  // Bottom spandrel wall (if sillHeight > 0.05)
  if (sillHeight > 0.05) {
    group.add(
      makeScaledBox(
        geos.unitBox,
        floorMats.facade,
        openingWidth,
        sillHeight,
        wallThickness,
        0,
        sillHeight / 2,
        wallCenterZ
      )
    );
  }

  // Top lintel above window
  const lintelH = Math.max(0.18, floorHeight - (sillHeight + openingHeight));
  group.add(
    makeScaledBox(
      geos.unitBox,
      floorMats.facade,
      openingWidth,
      lintelH,
      wallThickness,
      0,
      sillHeight + openingHeight + lintelH / 2,
      wallCenterZ
    )
  );

  // Projecting aluminium/stone window sill
  if (sillHeight > 0.05) {
    group.add(
      makeScaledBox(
        geos.unitBox,
        floorMats.sill,
        openingWidth + 0.08,
        0.055,
        recessDepth + 0.08,
        0,
        sillHeight + 0.025,
        -recessDepth / 2 + 0.03
      )
    );
  }

  // Recessed dark aluminium outer frame + mullions
  const frameZ = -recessDepth;
  const frameThick = 0.065;
  const frameDepth = 0.09;
  const winCenterY = sillHeight + openingHeight / 2;

  // Frame top, bottom, left, right
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.darkMetalFrame,
      openingWidth,
      frameThick,
      frameDepth,
      0,
      sillHeight + openingHeight - frameThick / 2,
      frameZ
    )
  );
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.darkMetalFrame,
      openingWidth,
      frameThick,
      frameDepth,
      0,
      sillHeight + frameThick / 2,
      frameZ
    )
  );
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.darkMetalFrame,
      frameThick,
      openingHeight,
      frameDepth,
      -openingWidth / 2 + frameThick / 2,
      winCenterY,
      frameZ
    )
  );
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.darkMetalFrame,
      frameThick,
      openingHeight,
      frameDepth,
      openingWidth / 2 - frameThick / 2,
      winCenterY,
      frameZ
    )
  );

  // Vertical center mullion (and side mullions for wide windows)
  const verticalDivs = openingWidth > 2.4 ? 3 : 2;
  for (let i = 1; i < verticalDivs; i++) {
    const mx = -openingWidth / 2 + (openingWidth * i) / verticalDivs;
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.darkMetalFrame,
        0.045,
        openingHeight - frameThick * 2,
        frameDepth * 0.85,
        mx,
        winCenterY,
        frameZ
      )
    );
  }

  // Optional horizontal transom bar
  if (hasTransom && openingHeight > 1.7) {
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.darkMetalFrame,
        openingWidth - frameThick * 2,
        0.04,
        frameDepth * 0.85,
        0,
        sillHeight + openingHeight * 0.72,
        frameZ
      )
    );
  }

  // Recessed Physical Glass Pane
  const glassMesh = makeScaledBox(
    geos.unitBox,
    mats.glassWindow,
    openingWidth - frameThick * 1.4,
    openingHeight - frameThick * 1.4,
    0.03,
    0,
    winCenterY,
    frameZ - 0.01,
    false,
    false
  );
  group.add(glassMesh);

  // Subtle warm interior light baffle behind secondary/gable windows when no full apartment unit backs them
  if (includeInterior) {
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.interiorWarmGlow,
        openingWidth * 0.7,
        0.16,
        0.05,
        0,
        floorHeight - 0.34,
        -wallThickness - 0.45,
        false,
        false
      )
    );
  }

  return group;
}

export interface BalconyAssemblyOptions {
  width: number;
  depth: number;
  slabThickness?: number;
  railingHeight?: number;
  hasPlanter?: boolean;
  sideWallLeft?: boolean;
  sideWallRight?: boolean;
}

/**
 * Constructs a true 3D cantilevered balcony or recessed loggia assembly:
 * structural slab, soffit edge, glass balustrade, dark metal stanchions,
 * continuous top handrail, optional side privacy walls, and planted box.
 * Local origin: attached to facade at Z=0, extending outward along +Z.
 */
export function createBalconyAssembly(
  opts: BalconyAssemblyOptions,
  mats: ApartmentMaterialLibrary,
  floorMats: {
    facade: THREE.Material;
    slabBand: THREE.Material;
    balconySlab: THREE.Material;
    sill: THREE.Material;
  },
  geos: FacadeGeometryCache
): THREE.Group {
  const group = new THREE.Group();
  const {
    width,
    depth,
    slabThickness = 0.22,
    railingHeight = 1.05,
    hasPlanter = false,
    sideWallLeft = false,
    sideWallRight = false
  } = opts;

  // Structural cantilevered slab
  group.add(
    makeScaledBox(
      geos.unitBox,
      floorMats.balconySlab,
      width,
      slabThickness,
      depth,
      0,
      slabThickness / 2,
      depth / 2
    )
  );

  // Subtle dark metal drip edge along balcony slab fascia
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.handrailMetal,
      width + 0.02,
      0.045,
      0.04,
      0,
      slabThickness - 0.02,
      depth
    )
  );

  const railBaseY = slabThickness;
  const glassY = railBaseY + railingHeight / 2;

  // Front laminated glass balustrade
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.glassBalustrade,
      width - 0.08,
      railingHeight - 0.08,
      0.03,
      0,
      glassY,
      depth - 0.05,
      false,
      false
    )
  );

  // Front metallic top handrail
  group.add(
    makeScaledBox(
      geos.unitBox,
      mats.handrailMetal,
      width,
      0.048,
      0.06,
      0,
      railBaseY + railingHeight,
      depth - 0.05
    )
  );

  // Left & Right sides (either solid architectural wing wall for loggias or glass balustrade)
  if (sideWallLeft) {
    group.add(
      makeScaledBox(
        geos.unitBox,
        floorMats.facade,
        0.22,
        2.92,
        depth - 0.04,
        -width / 2 + 0.14,
        1.48,
        depth / 2
      )
    );
  } else {
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.glassBalustrade,
        0.03,
        railingHeight - 0.08,
        depth - 0.08,
        -width / 2 + 0.05,
        glassY,
        depth / 2,
        false,
        false
      )
    );
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.handrailMetal,
        0.06,
        0.048,
        depth,
        -width / 2 + 0.05,
        railBaseY + railingHeight,
        depth / 2
      )
    );
  }

  if (sideWallRight) {
    group.add(
      makeScaledBox(
        geos.unitBox,
        floorMats.facade,
        0.22,
        2.92,
        depth - 0.04,
        width / 2 - 0.14,
        1.48,
        depth / 2
      )
    );
  } else {
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.glassBalustrade,
        0.03,
        railingHeight - 0.08,
        depth - 0.08,
        width / 2 - 0.05,
        glassY,
        depth / 2,
        false,
        false
      )
    );
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.handrailMetal,
        0.06,
        0.048,
        depth,
        width / 2 - 0.05,
        railBaseY + railingHeight,
        depth / 2
      )
    );
  }

  // Vertical metallic stanchion posts along front & corners
  const numPosts = Math.max(3, Math.round(width / 1.5) + 1);
  for (let i = 0; i < numPosts; i++) {
    const px = -width / 2 + 0.05 + ((width - 0.1) * i) / (numPosts - 1);
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.handrailMetal,
        0.04,
        railingHeight,
        0.04,
        px,
        railBaseY + railingHeight / 2,
        depth - 0.05
      )
    );
  }

  // Optional architectural balcony planter with greenery
  if (hasPlanter) {
    const planterW = Math.min(1.4, width * 0.32);
    const px = width / 2 - planterW / 2 - 0.22;
    const pz = depth - 0.36;
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.planterPot,
        planterW,
        0.42,
        0.38,
        px,
        railBaseY + 0.21,
        pz
      )
    );
    group.add(
      makeScaledBox(
        geos.unitBox,
        mats.planterSoil,
        planterW - 0.08,
        0.06,
        0.3,
        px,
        railBaseY + 0.4,
        pz,
        false,
        true
      )
    );
    for (let s = 0; s < 3; s++) {
      const shrub = new THREE.Mesh(geos.shrubCluster, mats.shrubFoliage);
      shrub.scale.set(0.22, 0.2, 0.2);
      shrub.position.set(
        px - planterW * 0.26 + s * (planterW * 0.26),
        railBaseY + 0.52,
        pz
      );
      shrub.castShadow = true;
      group.add(shrub);
    }
  }

  return group;
}

/**
 * Combines a recessed window/sliding-door bay, exterior vertical architectural
 * pier articulation, and a 3D balcony/loggia into one apartment facade module.
 */
export function createApartmentFacadeBay(
  params: {
    bayWidth: number;
    floorHeight: number;
    isGround: boolean;
    hasBalcony: boolean;
    hasPlanter: boolean;
    isCornerLeft: boolean;
    isCornerRight: boolean;
    isCornerLoggia: boolean;
  },
  mats: ApartmentMaterialLibrary,
  floorMats: {
    facade: THREE.Material;
    slabBand: THREE.Material;
    balconySlab: THREE.Material;
    sill: THREE.Material;
  },
  geos: FacadeGeometryCache
): THREE.Group {
  const bay = new THREE.Group();
  const {
    bayWidth,
    floorHeight,
    isGround,
    hasBalcony,
    hasPlanter,
    isCornerLeft,
    isCornerRight,
    isCornerLoggia
  } = params;

  const wallThickness = 0.36;
  const recessDepth = 0.22;

  // Split each apartment bay into:
  // (1) Full-height sliding terrace door segment (60% of bay) + balcony
  // (2) Elevated bedroom/dining window segment (40% of bay)
  const doorSegW = bayWidth * 0.58;
  const winSegW = bayWidth * 0.42;

  const doorBay = createRecessedWindowBay(
    {
      bayWidth: doorSegW,
      floorHeight,
      openingWidth: Math.min(doorSegW - 0.55, 2.75),
      openingHeight: floorHeight - 0.46,
      sillHeight: 0.14,
      wallThickness,
      recessDepth,
      hasTransom: true,
      includeInterior: false
    },
    mats,
    floorMats,
    geos
  );
  doorBay.position.x = -bayWidth / 2 + doorSegW / 2;
  bay.add(doorBay);

  const winBay = createRecessedWindowBay(
    {
      bayWidth: winSegW,
      floorHeight,
      openingWidth: Math.min(winSegW - 0.6, 1.85),
      openingHeight: isGround ? floorHeight - 0.95 : floorHeight - 1.12,
      sillHeight: isGround ? 0.55 : 0.78,
      wallThickness,
      recessDepth,
      hasTransom: false,
      includeInterior: false
    },
    mats,
    floorMats,
    geos
  );
  winBay.position.x = bayWidth / 2 - winSegW / 2;
  bay.add(winBay);

  // Subtle vertical architectural pilaster separating bays
  bay.add(
    makeScaledBox(
      geos.unitBox,
      floorMats.slabBand,
      0.18,
      floorHeight,
      0.08,
      -bayWidth / 2 + 0.09,
      floorHeight / 2,
      0.04
    )
  );

  // Projecting 3D balcony / loggia in front of the sliding terrace door segment
  if (hasBalcony) {
    const balconyWidth = Math.min(doorSegW + 0.35, bayWidth * 0.72);
    const balconyDepth = isGround ? 2.15 : 1.75;
    const balcony = createBalconyAssembly(
      {
        width: balconyWidth,
        depth: balconyDepth,
        slabThickness: 0.22,
        railingHeight: 1.05,
        hasPlanter,
        sideWallLeft: isCornerLoggia && isCornerLeft,
        sideWallRight: isCornerLoggia && isCornerRight
      },
      mats,
      floorMats,
      geos
    );
    balcony.position.set(-bayWidth / 2 + balconyWidth / 2 + 0.14, 0, 0);
    bay.add(balcony);
  }

  return bay;
}

/**
 * Helper to create a wall segment with an internal doorway cutout (header lintel + jamb walls).
 * Spans along local Z from zStart to zEnd at fixed xPos.
 */
function addPartitionWallWithDoorZ(
  parent: THREE.Group,
  geos: FacadeGeometryCache,
  mat: THREE.Material,
  xPos: number,
  zStart: number,
  zEnd: number,
  wallH: number,
  thickness: number,
  doorCenterZ: number,
  doorWidth = 0.9,
  doorHeight = 2.1
) {
  const minZ = Math.min(zStart, zEnd);
  const maxZ = Math.max(zStart, zEnd);
  const dMin = Math.max(minZ, doorCenterZ - doorWidth / 2);
  const dMax = Math.min(maxZ, doorCenterZ + doorWidth / 2);

  if (dMin - minZ > 0.05) {
    const len = dMin - minZ;
    parent.add(
      makeScaledBox(geos.unitBox, mat, thickness, wallH, len, xPos, wallH / 2, minZ + len / 2, true, true)
    );
  }
  if (maxZ - dMax > 0.05) {
    const len = maxZ - dMax;
    parent.add(
      makeScaledBox(geos.unitBox, mat, thickness, wallH, len, xPos, wallH / 2, dMax + len / 2, true, true)
    );
  }
  const lintelH = wallH - doorHeight;
  if (lintelH > 0.05 && dMax - dMin > 0.05) {
    parent.add(
      makeScaledBox(
        geos.unitBox,
        mat,
        thickness,
        lintelH,
        dMax - dMin,
        xPos,
        doorHeight + lintelH / 2,
        (dMin + dMax) / 2,
        true,
        true
      )
    );
  }
}

/**
 * Helper to create a wall segment along local X with an internal doorway cutout.
 */
function addPartitionWallWithDoorX(
  parent: THREE.Group,
  geos: FacadeGeometryCache,
  mat: THREE.Material,
  zPos: number,
  xStart: number,
  xEnd: number,
  wallH: number,
  thickness: number,
  doorCenterX: number,
  doorWidth = 0.95,
  doorHeight = 2.1
) {
  const minX = Math.min(xStart, xEnd);
  const maxX = Math.max(xStart, xEnd);
  const dMin = Math.max(minX, doorCenterX - doorWidth / 2);
  const dMax = Math.min(maxX, doorCenterX + doorWidth / 2);

  if (dMin - minX > 0.05) {
    const len = dMin - minX;
    parent.add(
      makeScaledBox(geos.unitBox, mat, len, wallH, thickness, minX + len / 2, wallH / 2, zPos, true, true)
    );
  }
  if (maxX - dMax > 0.05) {
    const len = maxX - dMax;
    parent.add(
      makeScaledBox(geos.unitBox, mat, len, wallH, thickness, dMax + len / 2, wallH / 2, zPos, true, true)
    );
  }
  const lintelH = wallH - doorHeight;
  if (lintelH > 0.05 && dMax - dMin > 0.05) {
    parent.add(
      makeScaledBox(
        geos.unitBox,
        mat,
        dMax - dMin,
        lintelH,
        thickness,
        (dMin + dMax) / 2,
        doorHeight + lintelH / 2,
        zPos,
        true,
        true
      )
    );
  }
}

/**
 * Constructs a true open-top architectural cutaway interior for an apartment bay:
 * - Oak parquet living/bedroom floor + ceramic tiled kitchen/bath zones
 * - Party walls, corridor wall with entry door, internal bedroom/bathroom partitions with doorways
 * - Living sofa, coffee table, rug, dining table, L-kitchen counter, bed with linen, wardrobe, bath vanity/shower
 * - Warm interior wall-wash & sconce glow visible through windows at Sunset/Night
 * - Separate ceiling panel returned for toggling off during Floor Isolation cutaway
 *
 * Local coordinates: bay center X=0, facade plane Z=0 (inward into apartment is -Z, depth = aptDepth).
 */
export function createApartmentInteriorUnit(
  params: {
    bayWidth: number;
    aptDepth: number;
    wallHeight: number;
    wallThickness?: number;
  },
  mats: ApartmentMaterialLibrary,
  geos: FacadeGeometryCache
): { interiorGroup: THREE.Group; ceilingMesh: THREE.Mesh } {
  const { bayWidth, aptDepth, wallHeight, wallThickness = 0.36 } = params;
  const interiorGroup = new THREE.Group();

  const innerFrontZ = -wallThickness;
  const innerBackZ = -aptDepth;
  const usableDepth = Math.max(2.6, aptDepth - wallThickness);
  const midZ = (innerFrontZ + innerBackZ) / 2;
  const partH = Math.max(2.3, wallHeight - 0.14);

  // Align divider between Living (left 58%) and Bedroom (right 42%) with facade mullion pier
  const dividerX = bayWidth * 0.08;
  const leftW = bayWidth / 2 + dividerX;
  const rightW = bayWidth / 2 - dividerX;
  const leftCenterX = -bayWidth / 2 + leftW / 2;
  const rightCenterX = dividerX + rightW / 2;

  // 1. Interior Floor Finishes (Oak Parquet in Living/Bedroom + Tile in Kitchen/Bath)
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorFloorWood,
      bayWidth - 0.14,
      0.06,
      usableDepth,
      0,
      0.03,
      midZ,
      false,
      true
    )
  );

  // Kitchen tiled pad (back-left) & Bathroom tiled pad (back-right)
  const kitchenD = Math.min(1.9, usableDepth * 0.42);
  const bathW = Math.min(1.95, rightW * 0.68);
  const bathD = Math.min(1.95, usableDepth * 0.42);

  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorTileFloor,
      Math.min(2.4, leftW * 0.56),
      0.07,
      kitchenD,
      -bayWidth / 2 + Math.min(2.4, leftW * 0.56) / 2 + 0.1,
      0.035,
      innerBackZ + kitchenD / 2,
      false,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorTileFloor,
      bathW,
      0.07,
      bathD,
      bayWidth / 2 - bathW / 2 - 0.1,
      0.035,
      innerBackZ + bathD / 2,
      false,
      true
    )
  );

  // 2. Party Walls (Left & Right) + Corridor Back Wall with Entry Doorway
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorWall,
      0.16,
      partH,
      usableDepth,
      -bayWidth / 2 + 0.08,
      partH / 2,
      midZ,
      true,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorWall,
      0.16,
      partH,
      usableDepth,
      bayWidth / 2 - 0.08,
      partH / 2,
      midZ,
      true,
      true
    )
  );

  // Corridor entry wall with doorway
  addPartitionWallWithDoorX(
    interiorGroup,
    geos,
    mats.interiorWall,
    innerBackZ + 0.08,
    -bayWidth / 2 + 0.14,
    bayWidth / 2 - 0.14,
    partH,
    0.15,
    dividerX - 0.65,
    0.95,
    2.1
  );

  // 3. Living / Bedroom Internal Partition Wall with Doorway Opening
  addPartitionWallWithDoorZ(
    interiorGroup,
    geos,
    mats.interiorAccentWall,
    dividerX,
    innerFrontZ - 0.05,
    innerBackZ + 0.15,
    partH,
    0.12,
    innerBackZ + bathD + 0.65,
    0.9,
    2.1
  );

  // 4. Bathroom Partition Enclosure (Back-Right corner) with Doorway
  const bathFrontZ = innerBackZ + bathD;
  const bathLeftX = bayWidth / 2 - bathW - 0.1;
  addPartitionWallWithDoorX(
    interiorGroup,
    geos,
    mats.interiorWall,
    bathFrontZ,
    bathLeftX,
    bayWidth / 2 - 0.14,
    partH,
    0.11,
    bathLeftX + bathW * 0.45,
    0.78,
    2.05
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorWall,
      0.11,
      partH,
      bathD,
      bathLeftX,
      partH / 2,
      innerBackZ + bathD / 2,
      true,
      true
    )
  );
  // Bathroom vanity + mirror + glass shower screen
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorCabinet,
      0.75,
      0.82,
      0.48,
      bayWidth / 2 - 0.6,
      0.44,
      innerBackZ + 0.36,
      false,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.glassBalustrade,
      0.04,
      1.9,
      0.9,
      bathLeftX + 0.85,
      0.98,
      innerBackZ + 0.55,
      false,
      false
    )
  );

  // 5. Kitchen Zone (Back-Left L-Counter + Upper Cabinet + Dining Table)
  const kitX = -bayWidth / 2 + 0.25;
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorCabinet,
      1.85,
      0.86,
      0.58,
      kitX + 0.92,
      0.46,
      innerBackZ + 0.42,
      true,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.darkMetalFrame,
      1.89,
      0.05,
      0.62,
      kitX + 0.92,
      0.91,
      innerBackZ + 0.42,
      false,
      true
    )
  );
  // Dining table & chairs near kitchen
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorFurniture,
      1.05,
      0.74,
      0.72,
      dividerX - 0.85,
      0.38,
      innerBackZ + 1.35,
      true,
      true
    )
  );

  // 6. Living Room Lounge (Rug, Modern Sofa, Coffee Table, TV Credenza — aligned to terrace doors)
  const livingZ = innerFrontZ - Math.min(1.75, usableDepth * 0.36);
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorRug,
      Math.min(2.2, leftW * 0.56),
      0.025,
      1.45,
      leftCenterX,
      0.072,
      livingZ,
      false,
      true
    )
  );
  // Sofa base & backrest
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorFurniture,
      Math.min(1.85, leftW * 0.48),
      0.38,
      0.78,
      leftCenterX - 0.1,
      0.26,
      livingZ - 0.25,
      true,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorFurniture,
      Math.min(1.85, leftW * 0.48),
      0.72,
      0.18,
      leftCenterX - 0.1,
      0.42,
      livingZ - 0.56,
      true,
      true
    )
  );
  // Coffee table
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.benchWood,
      0.88,
      0.34,
      0.52,
      leftCenterX - 0.1,
      0.22,
      livingZ + 0.42,
      true,
      true
    )
  );

  // 7. Bedroom Zone (Double Bed with Linen, Headboard, Side Tables, Wardrobe — aligned to bedroom window)
  const bedZ = innerFrontZ - Math.min(1.65, usableDepth * 0.34);
  const bedW = Math.min(1.65, rightW * 0.62);
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorFurniture,
      bedW,
      0.28,
      1.92,
      rightCenterX + 0.12,
      0.2,
      bedZ,
      true,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorLinen,
      bedW - 0.08,
      0.2,
      1.78,
      rightCenterX + 0.12,
      0.4,
      bedZ + 0.04,
      false,
      true
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorAccentWall,
      bedW + 0.16,
      0.92,
      0.1,
      rightCenterX + 0.12,
      0.52,
      bedZ - 0.94,
      true,
      true
    )
  );
  // Wardrobe along divider wall
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorCabinet,
      0.55,
      2.05,
      1.35,
      dividerX + 0.38,
      1.06,
      bedZ,
      true,
      true
    )
  );

  // 8. Warm Interior Wall-Wash Strips (mounted on inner partition & back walls for Sunset/Night glow)
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorWarmGlow,
      leftW * 0.55,
      0.45,
      0.06,
      leftCenterX,
      partH * 0.72,
      innerBackZ + 0.22,
      false,
      false
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorWarmGlow,
      0.06,
      0.42,
      usableDepth * 0.48,
      dividerX - 0.09,
      partH * 0.72,
      livingZ,
      false,
      false
    )
  );
  interiorGroup.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorWarmGlow,
      0.06,
      0.42,
      usableDepth * 0.42,
      dividerX + 0.09,
      partH * 0.72,
      bedZ,
      false,
      false
    )
  );

  // 9. Separate Ceiling Panel (hidden when this floor is isolated for clean cutaway)
  const ceilingMesh = makeScaledBox(
    geos.unitBox,
    mats.interiorLightCeiling,
    bayWidth - 0.22,
    0.08,
    usableDepth - 0.1,
    0,
    wallHeight - 0.06,
    midZ,
    false,
    false
  );

  return { interiorGroup, ceilingMesh };
}

/**
 * Constructs the central shared corridor + staircase & elevator core inside each floor.
 */
export function createFloorCoreAndCorridor(
  params: {
    floorWidth: number;
    corridorDepth: number;
    wallHeight: number;
  },
  mats: ApartmentMaterialLibrary,
  geos: FacadeGeometryCache
): THREE.Group {
  const core = new THREE.Group();
  const { floorWidth, corridorDepth, wallHeight } = params;
  const partH = Math.max(2.3, wallHeight - 0.14);

  // Corridor tiled floor
  core.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorTileFloor,
      floorWidth - 0.72,
      0.06,
      corridorDepth,
      0,
      0.03,
      0,
      false,
      true
    )
  );

  // Central Staircase & Elevator Core Enclosure
  const coreW = 3.4;
  const coreD = Math.max(1.5, corridorDepth - 0.25);
  core.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorAccentWall,
      coreW,
      partH,
      0.14,
      0,
      partH / 2,
      -coreD / 2,
      true,
      true
    )
  );
  core.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorAccentWall,
      0.14,
      partH,
      coreD,
      -coreW / 2,
      partH / 2,
      0,
      true,
      true
    )
  );
  core.add(
    makeScaledBox(
      geos.unitBox,
      mats.interiorAccentWall,
      0.14,
      partH,
      coreD,
      coreW / 2,
      partH / 2,
      0,
      true,
      true
    )
  );

  // Elevator steel door frame & stepped stair flight
  core.add(
    makeScaledBox(
      geos.unitBox,
      mats.darkMetalFrame,
      1.05,
      2.15,
      0.08,
      -0.8,
      1.08,
      coreD / 2 - 0.05,
      false,
      true
    )
  );
  for (let st = 0; st < 6; st++) {
    core.add(
      makeScaledBox(
        geos.unitBox,
        mats.interiorTileFloor,
        1.15,
        0.24,
        0.26,
        0.85,
        0.18 + st * 0.24,
        -coreD / 2 + 0.32 + st * 0.22,
        false,
        true
      )
    );
  }

  return core;
}
