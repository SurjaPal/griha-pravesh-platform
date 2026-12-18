import * as THREE from "three";
import { LightingMode } from "@/types/realestate";
import { ApartmentMaterialLibrary } from "./ApartmentMaterials";
import { FacadeGeometryCache } from "./ApartmentFacadeFactory";

export interface EnvironmentHandles {
  group: THREE.Group;
  streetLights: THREE.PointLight[];
  updateLighting: (mode: LightingMode) => void;
  dispose: () => void;
}

function makeBox(
  geo: THREE.BoxGeometry,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  castShadow = false,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

/**
 * Constructs the residential surroundings:
 * - Textured grass base & central paved courtyard plaza
 * - Concrete curbs, pedestrian sidewalks, asphalt drive, crosswalks & parking bay
 * - Instanced multi-cluster organic trees & shrubs (zero cone primitives)
 * - Courtyard benches & functional streetlights (casting real PointLights at night)
 * - Subtle distant architectural context blocks for horizon depth
 */
export function buildApartmentEnvironment(
  mats: ApartmentMaterialLibrary,
  geos: FacadeGeometryCache
): EnvironmentHandles {
  const group = new THREE.Group();
  const localDisposables: THREE.BufferGeometry[] = [];
  const localMaterials: THREE.Material[] = [];
  const streetLights: THREE.PointLight[] = [];

  // 1. Base Ground Lawn Plane
  const groundGeo = new THREE.PlaneGeometry(170, 170);
  localDisposables.push(groundGeo);
  const ground = new THREE.Mesh(groundGeo, mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // 2. Central Landscaped Courtyard Plaza & Pedestrian Spine
  group.add(makeBox(geos.unitBox, mats.courtyardPaver, 34, 0.08, 22, 0.5, 0.04, 1.5, false, true));
  // North-South pedestrian footpath connecting Building A/B to Building C
  group.add(makeBox(geos.unitBox, mats.sidewalkPaver, 4.2, 0.09, 36, 0.5, 0.045, 2.0, false, true));
  // East-West walkway in front of Buildings A & B
  group.add(makeBox(geos.unitBox, mats.sidewalkPaver, 48, 0.09, 3.2, 0.5, 0.045, -1.8, false, true));

  // Courtyard raised grass islands with concrete curb edging
  const lawnIslands: [number, number, number, number][] = [
    [-8.5, 3.8, 10, 5.2],
    [9.5, 3.8, 10, 5.2]
  ];
  lawnIslands.forEach(([lx, lz, lw, ld]) => {
    group.add(makeBox(geos.unitBox, mats.curbStone, lw + 0.36, 0.16, ld + 0.36, lx, 0.08, lz, true, true));
    group.add(makeBox(geos.unitBox, mats.grass, lw, 0.18, ld, lx, 0.095, lz, false, true));
  });

  // 3. Perimeter Asphalt Access Road, Curbs, Lane Markings & Parking Stalls
  const roadZ = 27.5;
  group.add(makeBox(geos.unitBox, mats.asphalt, 110, 0.06, 7.6, 0, 0.03, roadZ, false, true));
  // Curbs on both sides of access road
  group.add(makeBox(geos.unitBox, mats.curbStone, 110, 0.18, 0.28, 0, 0.09, roadZ - 3.9, true, true));
  group.add(makeBox(geos.unitBox, mats.curbStone, 110, 0.18, 0.28, 0, 0.09, roadZ + 3.9, true, true));
  // Pedestrian sidewalk along development side of road
  group.add(makeBox(geos.unitBox, mats.sidewalkPaver, 88, 0.11, 2.4, 0, 0.055, roadZ - 5.2, false, true));

  // Dashed road centerline markings
  for (let rx = -46; rx <= 46; rx += 5.5) {
    group.add(makeBox(geos.unitBox, mats.roadMarking, 2.4, 0.02, 0.14, rx, 0.068, roadZ, false, false));
  }
  // Pedestrian crosswalk leading to central promenade
  for (let cx = -1.4; cx <= 2.4; cx += 0.75) {
    group.add(makeBox(geos.unitBox, mats.roadMarking, 0.36, 0.02, 5.4, cx, 0.068, roadZ, false, false));
  }

  // Dedicated Visitor Parking Bay (East side of courtyard road)
  const parkX = 28;
  const parkZ = 18.5;
  group.add(makeBox(geos.unitBox, mats.asphalt, 14, 0.06, 10.5, parkX, 0.03, parkZ, false, true));
  group.add(makeBox(geos.unitBox, mats.curbStone, 14.4, 0.16, 0.26, parkX, 0.08, parkZ - 5.3, true, true));
  for (let s = 0; s < 5; s++) {
    const sx = parkX - 5.6 + s * 2.8;
    group.add(makeBox(geos.unitBox, mats.roadMarking, 0.1, 0.02, 4.8, sx, 0.068, parkZ - 2.4, false, false));
    group.add(makeBox(geos.unitBox, mats.curbStone, 1.8, 0.12, 0.18, sx + 1.4, 0.06, parkZ - 4.4, true, true));
  }

  // 4. Courtyard Wooden Benches
  const benchPositions: [number, number, number][] = [
    [-3.8, 1.6, Math.PI / 2],
    [4.8, 1.6, -Math.PI / 2],
    [-3.8, 6.2, Math.PI / 2],
    [4.8, 6.2, -Math.PI / 2]
  ];
  benchPositions.forEach(([bx, bz, brot]) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0.08, bz);
    bGroup.rotation.y = brot;
    bGroup.add(makeBox(geos.unitBox, mats.benchWood, 1.8, 0.08, 0.55, 0, 0.44, 0, true, true));
    bGroup.add(makeBox(geos.unitBox, mats.benchWood, 1.8, 0.36, 0.07, 0, 0.7, -0.24, true, true));
    bGroup.add(makeBox(geos.unitBox, mats.handrailMetal, 0.08, 0.44, 0.48, -0.72, 0.22, 0, true, true));
    bGroup.add(makeBox(geos.unitBox, mats.handrailMetal, 0.08, 0.44, 0.48, 0.72, 0.22, 0, true, true));
    group.add(bGroup);
  });

  // 5. Realistic Multi-Cluster Organic Trees (InstancedMesh — Zero Cones!)
  const treeSpecs: { x: number; z: number; scale: number; seed: number }[] = [
    { x: -29, z: -18, scale: 1.25, seed: 1 },
    { x: -31, z: -4, scale: 1.1, seed: 2 },
    { x: -29, z: 10, scale: 1.3, seed: 3 },
    { x: -22, z: 21, scale: 1.05, seed: 4 },
    { x: -11, z: 4.0, scale: 0.95, seed: 5 },
    { x: 12, z: 4.0, scale: 1.0, seed: 6 },
    { x: 31, z: -14, scale: 1.2, seed: 7 },
    { x: 32, z: 2, scale: 1.15, seed: 8 },
    { x: 20, z: 21, scale: 1.1, seed: 9 },
    { x: -1, z: -22, scale: 1.35, seed: 10 },
    { x: 16, z: -21, scale: 1.15, seed: 11 },
    { x: -18, z: -22, scale: 1.2, seed: 12 },
    { x: -36, z: 22, scale: 1.25, seed: 13 },
    { x: 38, z: 12, scale: 1.18, seed: 14 },
    { x: -14, z: 22, scale: 1.0, seed: 15 },
    { x: 15, z: 22, scale: 0.95, seed: 16 }
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.28, 3.2, 8);
  const canopyGeo = new THREE.IcosahedronGeometry(1.35, 1);
  localDisposables.push(trunkGeo, canopyGeo);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, treeSpecs.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  // Each tree has 5 overlapping organic foliage puffs across 3 natural greens + varied crown proportions
  const puffsPerTree = 5;
  const totalPuffs = treeSpecs.length * puffsPerTree;
  const countA = Math.ceil(totalPuffs * 0.45);
  const countB = Math.ceil(totalPuffs * 0.35);
  const countC = totalPuffs - countA - countB;

  const foliageA = new THREE.InstancedMesh(canopyGeo, mats.foliagePrimary, countA);
  const foliageB = new THREE.InstancedMesh(canopyGeo, mats.foliageSecondary, countB);
  const foliageC = new THREE.InstancedMesh(canopyGeo, mats.foliageAccent, countC);
  [foliageA, foliageB, foliageC].forEach((mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });

  const dummy = new THREE.Object3D();
  let idxA = 0;
  let idxB = 0;
  let idxC = 0;

  const puffOffsets: [number, number, number, number][] = [
    [0, 3.85, 0, 1.15],
    [-0.95, 3.25, 0.55, 0.85],
    [0.95, 3.35, -0.45, 0.88],
    [0.3, 3.2, 0.92, 0.78],
    [-0.4, 4.45, -0.5, 0.82]
  ];

  treeSpecs.forEach((t, ti) => {
    const isSlender = t.seed % 3 === 0;
    dummy.position.set(t.x, 1.6 * t.scale, t.z);
    dummy.rotation.set(0, t.seed * 0.9, 0);
    dummy.scale.set(t.scale * (isSlender ? 0.85 : 1.0), t.scale * (isSlender ? 1.18 : 1.0), t.scale * (isSlender ? 0.85 : 1.0));
    dummy.updateMatrix();
    trunkInst.setMatrixAt(ti, dummy.matrix);

    const rotY = t.seed * 1.17;
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    puffOffsets.forEach(([ox, oy, oz, os], pi) => {
      const rx = (ox * cos - oz * sin) * (isSlender ? 0.72 : 1.05);
      const rz = (ox * sin + oz * cos) * (isSlender ? 0.72 : 1.05);
      dummy.position.set(t.x + rx * t.scale, oy * t.scale * (isSlender ? 1.08 : 1.0), t.z + rz * t.scale);
      dummy.rotation.set(t.seed * 0.3 + pi, rotY, pi * 0.5);
      const s = t.scale * os;
      dummy.scale.set(s * (isSlender ? 0.82 : 1.12), s * (isSlender ? 1.08 : 0.84), s * (isSlender ? 0.82 : 1.04));
      dummy.updateMatrix();

      const bucket = (ti + pi) % 3;
      if (bucket === 0 && idxA < countA) {
        foliageA.setMatrixAt(idxA++, dummy.matrix);
      } else if (bucket === 1 && idxB < countB) {
        foliageB.setMatrixAt(idxB++, dummy.matrix);
      } else if (idxC < countC) {
        foliageC.setMatrixAt(idxC++, dummy.matrix);
      } else if (idxA < countA) {
        foliageA.setMatrixAt(idxA++, dummy.matrix);
      } else {
        foliageB.setMatrixAt(idxB++, dummy.matrix);
      }
    });
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  foliageA.instanceMatrix.needsUpdate = true;
  foliageB.instanceMatrix.needsUpdate = true;
  foliageC.instanceMatrix.needsUpdate = true;
  group.add(trunkInst, foliageA, foliageB, foliageC);

  // 6. Instanced Courtyard & Perimeter Shrubs
  const shrubCoords: [number, number, number][] = [
    [-12, 2.0, 0.7],
    [-6, 2.0, 0.65],
    [-12, 5.8, 0.75],
    [-5.5, 5.8, 0.6],
    [6, 2.0, 0.7],
    [12.5, 2.0, 0.65],
    [6.5, 5.8, 0.72],
    [12.5, 5.8, 0.68],
    [-3.2, -3.5, 0.62],
    [4.2, -3.5, 0.62],
    [-3.2, 8.8, 0.65],
    [4.2, 8.8, 0.65]
  ];
  const shrubInst = new THREE.InstancedMesh(geos.shrubCluster, mats.shrubFoliage, shrubCoords.length);
  shrubInst.castShadow = true;
  shrubInst.receiveShadow = true;
  shrubCoords.forEach(([sx, sz, ss], i) => {
    dummy.position.set(sx, ss * 0.55, sz);
    dummy.rotation.set(0, i * 0.8, 0);
    dummy.scale.set(ss * 1.25, ss * 0.75, ss);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(i, dummy.matrix);
  });
  shrubInst.instanceMatrix.needsUpdate = true;
  group.add(shrubInst);

  // 7. Architectural Streetlights & Courtyard Bollards (Actual Night PointLights)
  const lampCoords: [number, number, boolean][] = [
    [-2.5, 0.5, true],
    [3.5, 9.5, true],
    [-20, 22.8, false],
    [0.5, 22.8, false],
    [21, 22.8, false]
  ];

  lampCoords.forEach(([lx, lz, isBollard]) => {
    const h = isBollard ? 1.05 : 4.6;
    const poleW = isBollard ? 0.14 : 0.12;
    group.add(makeBox(geos.unitBox, mats.handrailMetal, poleW, h, poleW, lx, h / 2, lz, true, true));

    if (!isBollard) {
      group.add(makeBox(geos.unitBox, mats.handrailMetal, 0.18, 0.08, 0.95, lx, h, lz + 0.4, true, false));
    }

    const bulb = makeBox(
      geos.unitBox,
      mats.streetLampBulb,
      isBollard ? 0.16 : 0.22,
      0.08,
      isBollard ? 0.16 : 0.45,
      lx,
      isBollard ? h - 0.12 : h - 0.04,
      isBollard ? lz : lz + 0.65,
      false,
      false
    );
    group.add(bulb);

    const pt = new THREE.PointLight(0xffcf87, 0, isBollard ? 10 : 22, 1.8);
    pt.position.set(lx, isBollard ? h + 0.1 : h - 0.2, isBollard ? lz : lz + 0.7);
    group.add(pt);
    streetLights.push(pt);
  });

  // 8. Distant Neighborhood Context Masses (varied architectural silhouettes + night window bands)
  const contextMatA = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    roughness: 0.9,
    metalness: 0.04
  });
  const contextMatB = new THREE.MeshStandardMaterial({
    color: 0x4b4e54,
    roughness: 0.88,
    metalness: 0.04
  });
  const contextWinMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f38,
    emissive: 0xffc778,
    emissiveIntensity: 0.0,
    roughness: 0.4
  });
  localMaterials.push(contextMatA, contextMatB, contextWinMat);

  const contextBlocks: [number, number, number, number, number, boolean][] = [
    [-55, -38, 18, 12, 12, true],
    [-25, -45, 22, 16, 11, false],
    [18, -44, 20, 11, 13, true],
    [52, -32, 16, 15, 14, false],
    [-56, 8, 15, 10, 18, true],
    [54, 14, 18, 13, 16, false],
    [-38, 48, 22, 11, 12, true],
    [22, 48, 24, 14, 12, false]
  ];
  contextBlocks.forEach(([cx, cz, cw, ch, cd, useToneA], bi) => {
    const mat = useToneA ? contextMatA : contextMatB;
    group.add(makeBox(geos.unitBox, mat, cw, ch, cd, cx, ch / 2, cz, false, true));
    // Subtle penthouse setback & parapet on context mass
    group.add(
      makeBox(
        geos.unitBox,
        mat,
        cw * 0.72,
        2.4,
        cd * 0.72,
        cx,
        ch + 1.2,
        cz,
        false,
        true
      )
    );
    // Faint architectural window bands that glow gently at night
    for (let fy = 2.6; fy < ch - 1.2; fy += 3.2) {
      if ((bi + Math.round(fy)) % 2 === 0) {
        group.add(
          makeBox(
            geos.unitBox,
            contextWinMat,
            cw + 0.08,
            0.75,
            cd + 0.08,
            cx,
            fy,
            cz,
            false,
            false
          )
        );
      }
    }
  });

  const updateLighting = (mode: LightingMode) => {
    const intensity = mode === "night" ? 13.5 : mode === "sunset" ? 4.5 : 0;
    streetLights.forEach((pt) => {
      pt.intensity = intensity;
    });
    contextWinMat.emissiveIntensity = mode === "night" ? 0.45 : mode === "sunset" ? 0.14 : 0;
  };

  const dispose = () => {
    localDisposables.forEach((g) => g.dispose());
    localMaterials.forEach((m) => m.dispose());
  };

  return {
    group,
    streetLights,
    updateLighting,
    dispose
  };
}
