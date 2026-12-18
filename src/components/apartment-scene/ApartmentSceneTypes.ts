import * as THREE from "three";
import { LightingMode } from "@/types/realestate";

export type ApartmentStatus = "available" | "reserved" | "leased";

export type ApartmentCameraPreset =
  | "courtyard"
  | "aerial"
  | "street"
  | "facade"
  | "topdown";

export interface ApartmentUnit {
  id: string;
  code: string;
  buildingId: string;
  buildingName: string;
  floorNumber: number; // 0 = Ground, 1..N = Upper floors
  bayIndex: number; // Horizontal bay slot on that facade
  facadeSide: "front" | "back";
  rooms: number; // e.g., 2.5, 3.5, 4.5
  areaSqM: number;
  balconySqM: number;
  gardenSqM: number;
  orientation: "South" | "South-West" | "South-East" | "East" | "West" | "North";
  demoMonthlyChf: number; // Illustrative DEMO DATA only
  status: ApartmentStatus;
  hasPlanter: boolean;
  isCornerLoggia: boolean;
  isSetbackTerrace: boolean;
  highlights: string[];
}

export interface ApartmentBuildingConfig {
  id: string;
  name: string;
  subtitle: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
  floors: number; // Total floors including ground (e.g. 5 => floors 0..4)
  groundFloorHeight: number;
  typicalFloorHeight: number;
  topFloorSetback: number;
  baysPerFacade: number;
  facadeTone: "sand" | "limestone" | "warm-concrete";
  description: string;
  /** Unobstructed building-specific camera offsets relative to building center/floor */
  cameraApproach: {
    buildingOffset: [number, number, number];
    floorOffset: [number, number, number];
    preferFrontSideSign: 1 | -1;
  };
}

export interface PickingUserData {
  kind: "apartment" | "floor" | "building";
  buildingId: string;
  floorNumber?: number;
  apartmentId?: string;
}

export interface BuiltFloorHandles {
  floorNumber: number;
  group: THREE.Group;
  ceilingGroup: THREE.Group;
  hitMeshes: THREE.Mesh[];
  apartmentVisualBounds: Map<string, { box: THREE.Box3; center: THREE.Vector3 }>;
  materialsToFade: THREE.Material[];
}

export interface BuiltBuildingHandles {
  config: ApartmentBuildingConfig;
  group: THREE.Group;
  roofGroup: THREE.Group;
  floors: Map<number, BuiltFloorHandles>;
  occluderMaterials: THREE.Material[];
  boundingBox: THREE.Box3;
  center: THREE.Vector3;
}

export interface ApartmentSceneState {
  lighting: LightingMode;
  selectedBuildingId: string | null;
  selectedFloor: number | null;
  isolateFloor: boolean;
  selectedApartmentId: string | null;
  hoveredTarget: PickingUserData | null;
  cameraPreset: ApartmentCameraPreset;
}
