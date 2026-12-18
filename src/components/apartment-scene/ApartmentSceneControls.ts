import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ApartmentCameraPreset,
  ApartmentUnit,
  BuiltBuildingHandles
} from "./ApartmentSceneTypes";

export interface SceneCameraController {
  controls: OrbitControls;
  applyPreset: (preset: ApartmentCameraPreset) => void;
  focusBuilding: (building: BuiltBuildingHandles) => void;
  focusFloor: (building: BuiltBuildingHandles, floorNumber: number) => void;
  focusApartment: (
    building: BuiltBuildingHandles,
    apartment: ApartmentUnit,
    allBuildings?: BuiltBuildingHandles[]
  ) => void;
  update: () => void;
  dispose: () => void;
}

const PRESET_TARGETS: Record<
  ApartmentCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  courtyard: { pos: [31, 22, 46], target: [-4.5, 5.5, 1] },
  aerial: { pos: [44, 38, 46], target: [-3, 4, 0] },
  street: { pos: [-28, 9.5, 42], target: [0, 7, 2] },
  // Positioned inside the open central courtyard (z=+4.0, 2.75m clear of Building C's north balconies at z=+6.75)
  facade: { pos: [-2.8, 9.2, 4.0], target: [-14.5, 6.8, -5.2] },
  topdown: { pos: [-3, 64, 10], target: [-3, 0, 1] }
};

function clampPositionOutsideBuildings(
  camPos: THREE.Vector3,
  target: THREE.Vector3,
  excludeBuildingId: string,
  allBuildings: BuiltBuildingHandles[]
): THREE.Vector3 {
  const dir = camPos.clone().sub(target);
  const fullDist = dir.length();
  if (fullDist < 1) return camPos;
  const ray = new THREE.Ray(target.clone(), dir.clone().normalize());
  const hitPoint = new THREE.Vector3();

  let bestDist = fullDist;
  for (const other of allBuildings) {
    if (other.config.id === excludeBuildingId) continue;
    const expanded = other.boundingBox.clone().expandByScalar(1.6);
    if (ray.intersectBox(expanded, hitPoint)) {
      const d = target.distanceTo(hitPoint);
      if (d > 5.5 && d < bestDist) {
        bestDist = d - 0.8;
      }
    }
  }
  return target.clone().addScaledVector(dir.normalize(), bestDist);
}

export function createSceneCameraController(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  getObstacles?: () => BuiltBuildingHandles[]
): SceneCameraController {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minPolarAngle = 0.14;
  controls.minDistance = 8;
  controls.maxDistance = 95;
  controls.target.set(-4.5, 5.5, 1);
  camera.position.set(31, 22, 46);
  controls.update();

  const desiredPos = new THREE.Vector3().copy(camera.position);
  const desiredTarget = new THREE.Vector3().copy(controls.target);
  let animating = false;
  let lastTimeMs = typeof performance !== "undefined" ? performance.now() : Date.now();

  const onUserInteract = () => {
    animating = false;
  };
  controls.addEventListener("start", onUserInteract);

  const animateTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
    desiredPos.copy(pos);
    desiredTarget.copy(target);
    animating = true;
  };

  const applyPreset = (preset: ApartmentCameraPreset) => {
    const cfg = PRESET_TARGETS[preset] || PRESET_TARGETS.courtyard;
    animateTo(new THREE.Vector3(...cfg.pos), new THREE.Vector3(...cfg.target));
  };

  const focusBuilding = (building: BuiltBuildingHandles) => {
    const center = building.center.clone();
    const rot = building.config.rotationY;
    const offset = new THREE.Vector3(...building.config.cameraApproach.buildingOffset).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      rot
    );
    animateTo(center.clone().add(offset), center);
  };

  const focusFloor = (building: BuiltBuildingHandles, floorNumber: number) => {
    const fl = building.floors.get(floorNumber);
    if (!fl) return;
    const worldY = fl.group.position.y + 1.5;
    const target = new THREE.Vector3(
      building.config.position[0],
      worldY,
      building.config.position[2]
    );
    const offset = new THREE.Vector3(...building.config.cameraApproach.floorOffset).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      building.config.rotationY
    );
    animateTo(target.clone().add(offset), target);
  };

  const focusApartment = (
    building: BuiltBuildingHandles,
    apartment: ApartmentUnit,
    allBuildings: BuiltBuildingHandles[] = []
  ) => {
    const fl = building.floors.get(apartment.floorNumber);
    const bounds = fl?.apartmentVisualBounds.get(apartment.id);
    if (!bounds) {
      focusBuilding(building);
      return;
    }

    building.group.updateMatrixWorld(true);
    const worldCenter = bounds.center.clone().applyMatrix4(building.group.matrixWorld);
    const outwardZ = apartment.facadeSide === "front" ? 1 : -1;
    const diagX = building.config.id === "haus-ost" ? -3.4 : 3.2;
    const localOffset = new THREE.Vector3(
      diagX,
      3.6,
      outwardZ * 10.6
    ).applyAxisAngle(new THREE.Vector3(0, 1, 0), building.config.rotationY);

    let camPos = worldCenter.clone().add(localOffset);
    if (allBuildings.length > 0) {
      camPos = clampPositionOutsideBuildings(
        camPos,
        worldCenter,
        building.config.id,
        allBuildings
      );
    }
    animateTo(camPos, worldCenter);
  };

  const update = () => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = Math.min(0.15, Math.max(0.008, (now - lastTimeMs) / 1000));
    lastTimeMs = now;

    if (animating) {
      const alpha = 1 - Math.exp(-7.5 * dt);
      camera.position.lerp(desiredPos, alpha);
      controls.target.lerp(desiredTarget, alpha);

      // Prevent intermediate interpolation path from slicing through non-target buildings (e.g. Building C)
      if (getObstacles) {
        const obstacles = getObstacles();
        for (let i = 0; i < obstacles.length; i++) {
          const b = obstacles[i];
          const box = b.boundingBox;
          const pad = 1.25;
          if (
            camera.position.x >= box.min.x - pad &&
            camera.position.x <= box.max.x + pad &&
            camera.position.z >= box.min.z - pad &&
            camera.position.z <= box.max.z + pad &&
            camera.position.y >= box.min.y - pad &&
            camera.position.y <= box.max.y + pad
          ) {
            camera.position.y = box.max.y + 1.8;
          }
        }
      }

      if (
        camera.position.distanceTo(desiredPos) < 0.08 &&
        controls.target.distanceTo(desiredTarget) < 0.08
      ) {
        animating = false;
      }
    }
    controls.update();
  };

  const dispose = () => {
    controls.removeEventListener("start", onUserInteract);
    controls.dispose();
  };

  return {
    controls,
    applyPreset,
    focusBuilding,
    focusFloor,
    focusApartment,
    update,
    dispose
  };
}
