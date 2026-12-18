import * as THREE from "three";
import { BuiltBuildingHandles, PickingUserData } from "./ApartmentSceneTypes";

export interface PickingRig {
  raycast: (
    ndcX: number,
    ndcY: number,
    camera: THREE.Camera,
    buildings: BuiltBuildingHandles[]
  ) => PickingUserData | null;
  dispose: () => void;
}

export function createPickingRig(): PickingRig {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const raycast = (
    ndcX: number,
    ndcY: number,
    camera: THREE.Camera,
    buildings: BuiltBuildingHandles[]
  ): PickingUserData | null => {
    pointer.set(ndcX, ndcY);
    raycaster.setFromCamera(pointer, camera);

    const targets: THREE.Object3D[] = [];
    buildings.forEach((b) => {
      b.floors.forEach((f) => {
        if (!f.group.visible) return;
        f.hitMeshes.forEach((hm) => targets.push(hm));
      });
    });

    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length === 0) return null;

    const ud = hits[0].object.userData as PickingUserData | undefined;
    return ud || null;
  };

  return {
    raycast,
    dispose: () => {
      // No retained GPU resources
    }
  };
}

export interface HighlightBoxHandles {
  root: THREE.Group;
  update: (
    buildings: BuiltBuildingHandles[],
    buildingId: string | null,
    apartmentId: string | null,
    floorNumber: number | null
  ) => void;
  dispose: () => void;
}

/**
 * Creates a reusable wireframe + translucent shell highlight group that snaps
 * to any hovered/selected apartment, floor, or building with zero geometry rebuilds.
 */
export function createHighlightBox(
  colorHex: number,
  fillOpacity: number
): HighlightBoxHandles {
  const root = new THREE.Group();
  root.visible = false;

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const edgesGeo = new THREE.EdgesGeometry(boxGeo);
  const fillMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: fillOpacity,
    depthWrite: false
  });
  const lineMat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.95
  });

  const fillMesh = new THREE.Mesh(boxGeo, fillMat);
  const edgeMesh = new THREE.LineSegments(edgesGeo, lineMat);
  const innerGroup = new THREE.Group();
  innerGroup.add(fillMesh, edgeMesh);
  root.add(innerGroup);

  const size = new THREE.Vector3();

  const update = (
    buildings: BuiltBuildingHandles[],
    buildingId: string | null,
    apartmentId: string | null,
    floorNumber: number | null
  ) => {
    if (!buildingId) {
      root.visible = false;
      return;
    }

    const bldg = buildings.find((b) => b.config.id === buildingId);
    if (!bldg) {
      root.visible = false;
      return;
    }

    root.position.copy(bldg.group.position);
    root.rotation.y = bldg.group.rotation.y;

    if (apartmentId) {
      for (const floor of bldg.floors.values()) {
        const entry = floor.apartmentVisualBounds.get(apartmentId);
        if (entry && floor.group.visible) {
          entry.box.getSize(size);
          innerGroup.position.copy(entry.center);
          innerGroup.scale.set(size.x + 0.14, size.y + 0.12, size.z + 0.14);
          root.visible = true;
          return;
        }
      }
    }

    if (floorNumber !== null) {
      const fl = bldg.floors.get(floorNumber);
      if (fl && fl.group.visible) {
        const isTop = floorNumber === bldg.config.floors - 1;
        const inset = isTop ? bldg.config.topFloorSetback : 0;
        const h = floorNumber === 0 ? bldg.config.groundFloorHeight : bldg.config.typicalFloorHeight;
        innerGroup.position.set(0, fl.group.position.y + h / 2, 0);
        innerGroup.scale.set(
          bldg.config.width - inset * 2 + 0.8,
          h + 0.1,
          bldg.config.depth - inset * 2 + 3.8
        );
        root.visible = true;
        return;
      }
    }

    // Whole building highlight
    const totalH =
      bldg.config.groundFloorHeight +
      (bldg.config.floors - 1) * bldg.config.typicalFloorHeight +
      0.8;
    innerGroup.position.set(0, totalH / 2, 0);
    innerGroup.scale.set(bldg.config.width + 1.2, totalH + 0.4, bldg.config.depth + 4.0);
    root.visible = true;
  };

  const dispose = () => {
    boxGeo.dispose();
    edgesGeo.dispose();
    fillMat.dispose();
    lineMat.dispose();
  };

  return { root, update, dispose };
}
