"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { LightingMode } from "@/types/realestate";
import {
  ApartmentBuildingConfig,
  ApartmentCameraPreset,
  ApartmentUnit,
  BuiltBuildingHandles,
  PickingUserData
} from "./ApartmentSceneTypes";
import {
  buildOutdoorSkyEnvironment,
  createApartmentMaterialLibrary
} from "./ApartmentMaterials";
import { createFacadeGeometryCache } from "./ApartmentFacadeFactory";
import { buildApartmentBuilding } from "./ApartmentBuildingFactory";
import { buildApartmentEnvironment } from "./ApartmentEnvironmentFactory";
import { createHighlightBox, createPickingRig } from "./ApartmentPicking";
import { createSceneCameraController } from "./ApartmentSceneControls";

interface ApartmentReferenceScene3DProps {
  buildings: ApartmentBuildingConfig[];
  apartments: ApartmentUnit[];
  lighting: LightingMode;
  cameraPreset: ApartmentCameraPreset;
  selectedBuildingId: string | null;
  selectedFloor: number | null;
  isolateFloor: boolean;
  selectedApartmentId: string | null;
  hoveredTarget: PickingUserData | null;
  hdrEnvPath?: string;
  paused?: boolean;
  onSelectTarget: (target: PickingUserData | null) => void;
  onHoverTarget: (target: PickingUserData | null) => void;
}

interface SceneContextRefs {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  hemiLight: THREE.HemisphereLight;
  sunLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  interiorGlowLights: THREE.PointLight[];
  builtBuildings: BuiltBuildingHandles[];
  updateEnvironmentLighting: (mode: LightingMode) => void;
  updateMaterialLighting: (mode: LightingMode) => void;
  cameraController: ReturnType<typeof createSceneCameraController>;
  hoverHighlight: ReturnType<typeof createHighlightBox>;
  selectHighlight: ReturnType<typeof createHighlightBox>;
  envMaps: Partial<Record<LightingMode, { envMap: THREE.Texture; dispose: () => void }>>;
}

const SKY_COLORS: Record<LightingMode, number> = {
  day: 0xc5d8ea,
  sunset: 0x3b2c3f,
  night: 0x090e18
};

function setMaterialGroupOpacity(materials: THREE.Material[], opacity: number) {
  const isTranslucent = opacity < 0.99;
  for (let i = 0; i < materials.length; i++) {
    const m = materials[i];
    m.transparent = isTranslucent;
    m.opacity = opacity;
    m.depthWrite = !isTranslucent;
  }
}

export default function ApartmentReferenceScene3D({
  buildings,
  apartments,
  lighting,
  cameraPreset,
  selectedBuildingId,
  selectedFloor,
  isolateFloor,
  selectedApartmentId,
  hoveredTarget,
  hdrEnvPath,
  paused = false,
  onSelectTarget,
  onHoverTarget
}: ApartmentReferenceScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<SceneContextRefs | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const resumeLoopRef = useRef<(() => void) | null>(null);

  const onSelectRef = useRef(onSelectTarget);
  const onHoverRef = useRef(onHoverTarget);
  onSelectRef.current = onSelectTarget;
  onHoverRef.current = onHoverTarget;

  const selectionStateRef = useRef({
    selectedBuildingId,
    selectedFloor,
    isolateFloor
  });
  selectionStateRef.current = { selectedBuildingId, selectedFloor, isolateFloor };

  // Persistent WebGLRenderer, Scene, Camera, Materials, Buildings & Landscaping
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SKY_COLORS.day);
    scene.fog = new THREE.FogExp2(SKY_COLORS.day, 0.0042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.25, 260);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const envMaps: Partial<Record<LightingMode, { envMap: THREE.Texture; dispose: () => void }>> =
      {};
    let disposed = false;

    // Build outdoor sky PMREM environment for Day immediately + Sunset/Night lazily
    buildOutdoorSkyEnvironment(renderer, "day", hdrEnvPath).then((res) => {
      if (disposed) {
        res.dispose();
        return;
      }
      envMaps.day = res;
      scene.environment = res.envMap;
      scene.environmentIntensity = 0.82;
    });

    // Natural lighting rig (Hemisphere + Key Sun + Cool Sky Fill)
    const hemiLight = new THREE.HemisphereLight(0xdfecff, 0x3b3d38, 0.82);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4e0, 2.35);
    sunLight.position.set(36, 48, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 125;
    sunLight.shadow.camera.left = -38;
    sunLight.shadow.camera.right = 38;
    sunLight.shadow.camera.top = 38;
    sunLight.shadow.camera.bottom = -38;
    sunLight.shadow.bias = -0.00015;
    sunLight.shadow.normalBias = 0.035;
    sunLight.shadow.radius = 2;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x9ec5f8, 0.55);
    fillLight.position.set(-34, 22, -26);
    scene.add(fillLight);

    // Shared PBR materials, geometry cache, environment & buildings
    const mats = createApartmentMaterialLibrary();
    const geos = createFacadeGeometryCache();

    const envHandles = buildApartmentEnvironment(mats, geos);
    scene.add(envHandles.group);

    const interiorGlowLights: THREE.PointLight[] = [];
    const builtBuildings = buildings.map((cfg) => {
      const b = buildApartmentBuilding(cfg, apartments, mats, geos);
      scene.add(b.group);

      // Warm interior architectural lights inside each building for Sunset & Night depth
      [-cfg.width * 0.24, cfg.width * 0.24].forEach((lx) => {
        const pt = new THREE.PointLight(0xffb869, 0, 22, 1.5);
        pt.position.set(lx, cfg.groundFloorHeight + cfg.typicalFloorHeight * 1.4, 1.6);
        b.group.add(pt);
        interiorGlowLights.push(pt);
      });

      return b;
    });

    const hoverHighlight = createHighlightBox(0xf6d58e, 0.16);
    const selectHighlight = createHighlightBox(0x38bdf8, 0.24);
    scene.add(hoverHighlight.root, selectHighlight.root);

    const cameraController = createSceneCameraController(
      camera,
      renderer.domElement,
      () => builtBuildings
    );
    const picking = createPickingRig();

    ctxRef.current = {
      scene,
      renderer,
      camera,
      hemiLight,
      sunLight,
      fillLight,
      interiorGlowLights,
      builtBuildings,
      updateEnvironmentLighting: envHandles.updateLighting,
      updateMaterialLighting: mats.updateLightingLook,
      cameraController,
      hoverHighlight,
      selectHighlight,
      envMaps
    };

    // Pointer picking (distinguish click vs orbit drag)
    let downX = 0;
    let downY = 0;
    let pointerMoved = 0;
    let lastHoverKey = "";

    const getNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      pointerMoved = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.buttons > 0) {
        pointerMoved += Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
        downX = e.clientX;
        downY = e.clientY;
        return;
      }
      const ndc = getNdc(e);
      const hit = picking.raycast(ndc.x, ndc.y, camera, builtBuildings);
      const key = hit
        ? `${hit.kind}:${hit.buildingId}:${hit.floorNumber ?? ""}:${hit.apartmentId ?? ""}`
        : "";
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
      if (key !== lastHoverKey) {
        lastHoverKey = key;
        onHoverRef.current(hit);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointerMoved < 6) {
        const ndc = getNdc(e);
        const hit = picking.raycast(ndc.x, ndc.y, camera, builtBuildings);
        if (hit) {
          onSelectRef.current(hit);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    const resizeObs = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObs?.observe(container);

    // Reusable ray helpers for live occlusion detection (non-selected buildings between camera and target)
    const sightRay = new THREE.Ray();
    const sightHit = new THREE.Vector3();
    const sightDir = new THREE.Vector3();
    const lastOccluded = new Map<string, boolean>();

    let rafId = 0;
    let loopRunning = false;

    const animate = () => {
      if (pausedRef.current || disposed) {
        loopRunning = false;
        rafId = 0;
        return;
      }
      loopRunning = true;
      rafId = requestAnimationFrame(animate);
      cameraController.update();

      // Dynamic occlusion fading: if a building is selected and another building intersects camera->target ray, fade it
      const { selectedBuildingId: activeBldgId, isolateFloor: isIso, selectedFloor: activeFl } =
        selectionStateRef.current;

      if (activeBldgId) {
        sightDir.copy(cameraController.controls.target).sub(camera.position);
        const targetDist = sightDir.length();
        if (targetDist > 0.5) {
          sightRay.set(camera.position, sightDir.normalize());
          for (let i = 0; i < builtBuildings.length; i++) {
            const b = builtBuildings[i];
            if (b.config.id === activeBldgId) {
              if (lastOccluded.get(b.config.id)) {
                lastOccluded.set(b.config.id, false);
                setMaterialGroupOpacity(b.occluderMaterials, 1.0);
                b.roofGroup.visible = true;
              }
              continue;
            }
            const forceFade = isIso && activeFl !== null;
            const intersects =
              forceFade ||
              (sightRay.intersectBox(b.boundingBox, sightHit) !== null &&
                camera.position.distanceTo(sightHit) < targetDist - 1.5);

            if (lastOccluded.get(b.config.id) !== intersects) {
              lastOccluded.set(b.config.id, intersects);
              setMaterialGroupOpacity(b.occluderMaterials, intersects ? 0.2 : 1.0);
              b.roofGroup.visible = !intersects;
            }
          }
        }
      } else {
        for (let i = 0; i < builtBuildings.length; i++) {
          const b = builtBuildings[i];
          if (lastOccluded.get(b.config.id)) {
            lastOccluded.set(b.config.id, false);
            setMaterialGroupOpacity(b.occluderMaterials, 1.0);
            b.roofGroup.visible = true;
          }
        }
      }

      renderer.render(scene, camera);
    };

    resumeLoopRef.current = () => {
      if (!pausedRef.current && !loopRunning && !disposed) {
        animate();
      }
    };

    // Render one initial frame even if paused so canvas is never blank, then continue if unpaused
    if (pausedRef.current) {
      cameraController.update();
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      disposed = true;
      resumeLoopRef.current = null;
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      resizeObs?.disconnect();

      cameraController.dispose();
      picking.dispose();
      hoverHighlight.dispose();
      selectHighlight.dispose();
      envHandles.dispose();

      builtBuildings.forEach((b) => {
        b.floors.forEach((fl) => {
          fl.hitMeshes.forEach((hm) => {
            hm.geometry.dispose();
            if (Array.isArray(hm.material)) {
              hm.material.forEach((m) => m.dispose());
            } else {
              hm.material.dispose();
            }
          });
        });
      });

      geos.dispose();
      mats.dispose();
      Object.values(envMaps).forEach((entry) => entry?.dispose());
      renderer.dispose();
      ctxRef.current = null;
    };
  }, [buildings, apartments, hdrEnvPath]);

  // Lighting State Sync (Day / Sunset / Night + Outdoor Sky PMREM + Interior Glow)
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    let cancelled = false;
    const skyColor = SKY_COLORS[lighting];
    ctx.scene.background = new THREE.Color(skyColor);
    if (ctx.scene.fog instanceof THREE.FogExp2) {
      ctx.scene.fog.color.setHex(skyColor);
      ctx.scene.fog.density = lighting === "night" ? 0.0065 : 0.0042;
    }

    const applyEnv = (entry: { envMap: THREE.Texture; dispose: () => void }) => {
      if (cancelled || ctxRef.current !== ctx) return;
      ctx.scene.environment = entry.envMap;
    };

    const cached = ctx.envMaps[lighting];
    if (cached) {
      applyEnv(cached);
    } else {
      buildOutdoorSkyEnvironment(ctx.renderer, lighting, hdrEnvPath).then((entry) => {
        if (cancelled || ctxRef.current !== ctx) {
          entry.dispose();
          return;
        }
        ctx.envMaps[lighting] = entry;
        applyEnv(entry);
      });
    }

    if (lighting === "day") {
      ctx.hemiLight.color.setHex(0xdcecff);
      ctx.hemiLight.groundColor.setHex(0x464840);
      ctx.hemiLight.intensity = 0.85;
      ctx.sunLight.color.setHex(0xfff5e4);
      ctx.sunLight.intensity = 2.45;
      ctx.sunLight.position.set(36, 48, 28);
      ctx.fillLight.color.setHex(0x9ec5f8);
      ctx.fillLight.intensity = 0.55;
      ctx.scene.environmentIntensity = 0.82;
      ctx.renderer.toneMappingExposure = 1.05;
      ctx.interiorGlowLights.forEach((pt) => {
        pt.intensity = 0;
      });
    } else if (lighting === "sunset") {
      ctx.hemiLight.color.setHex(0xffb47d);
      ctx.hemiLight.groundColor.setHex(0x28232d);
      ctx.hemiLight.intensity = 0.65;
      ctx.sunLight.color.setHex(0xff9252);
      ctx.sunLight.intensity = 2.15;
      ctx.sunLight.position.set(-42, 18, 26);
      ctx.fillLight.color.setHex(0x7c8cc4);
      ctx.fillLight.intensity = 0.45;
      ctx.scene.environmentIntensity = 0.58;
      ctx.renderer.toneMappingExposure = 1.02;
      ctx.interiorGlowLights.forEach((pt) => {
        pt.intensity = 5.5;
      });
    } else {
      ctx.hemiLight.color.setHex(0x364d78);
      ctx.hemiLight.groundColor.setHex(0x0c0e14);
      ctx.hemiLight.intensity = 0.34;
      ctx.sunLight.color.setHex(0x7b9dd4);
      ctx.sunLight.intensity = 0.48;
      ctx.sunLight.position.set(22, 42, -26);
      ctx.fillLight.color.setHex(0x2c4266);
      ctx.fillLight.intensity = 0.25;
      ctx.scene.environmentIntensity = 0.22;
      ctx.renderer.toneMappingExposure = 1.12;
      ctx.interiorGlowLights.forEach((pt) => {
        pt.intensity = 15.0;
      });
    }

    ctx.updateEnvironmentLighting(lighting);
    ctx.updateMaterialLighting(lighting);

    return () => {
      cancelled = true;
    };
  }, [lighting, hdrEnvPath]);

  // Floor Isolation & Architectural Cutaway Sync (Zero Geometry Rebuild)
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    ctx.builtBuildings.forEach((bldg) => {
      const isTargetBuilding = bldg.config.id === selectedBuildingId;
      const isolatingThis = isolateFloor && isTargetBuilding && selectedFloor !== null;

      if (isTargetBuilding) {
        bldg.roofGroup.visible = !isolatingThis;
      }

      bldg.floors.forEach((fl) => {
        if (!isolatingThis || selectedFloor === null) {
          fl.group.visible = true;
          fl.ceilingGroup.visible = true;
          if (isTargetBuilding) {
            setMaterialGroupOpacity(fl.materialsToFade, 1.0);
          }
          return;
        }

        if (fl.floorNumber > selectedFloor) {
          fl.group.visible = false;
          fl.ceilingGroup.visible = false;
        } else if (fl.floorNumber < selectedFloor) {
          fl.group.visible = true;
          fl.ceilingGroup.visible = true;
          setMaterialGroupOpacity(fl.materialsToFade, 0.24);
        } else {
          // Active isolated floor: keep walls, glazing, partitions & furniture 100% crisp,
          // and hide its ceilingGroup so the user looks straight into the cutaway floor plan!
          fl.group.visible = true;
          fl.ceilingGroup.visible = false;
          setMaterialGroupOpacity(fl.materialsToFade, 1.0);
        }
      });
    });

    ctx.selectHighlight.update(
      ctx.builtBuildings,
      selectedBuildingId,
      selectedApartmentId,
      selectedFloor
    );
  }, [selectedBuildingId, selectedFloor, isolateFloor, selectedApartmentId]);

  // Hover Highlight Sync
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.hoverHighlight.update(
      ctx.builtBuildings,
      hoveredTarget?.buildingId || null,
      hoveredTarget?.apartmentId || null,
      hoveredTarget?.floorNumber ?? null
    );
  }, [hoveredTarget]);

  // Camera Focus Transitions (Apartment > Floor > Building > Preset)
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    if (selectedApartmentId) {
      const apt = apartments.find((a) => a.id === selectedApartmentId);
      const bldg = apt ? ctx.builtBuildings.find((b) => b.config.id === apt.buildingId) : null;
      if (apt && bldg) {
        ctx.cameraController.focusApartment(bldg, apt, ctx.builtBuildings);
        return;
      }
    }

    if (selectedBuildingId && selectedFloor !== null) {
      const bldg = ctx.builtBuildings.find((b) => b.config.id === selectedBuildingId);
      if (bldg) {
        ctx.cameraController.focusFloor(bldg, selectedFloor);
        return;
      }
    }

    if (selectedBuildingId) {
      const bldg = ctx.builtBuildings.find((b) => b.config.id === selectedBuildingId);
      if (bldg) {
        ctx.cameraController.focusBuilding(bldg);
        return;
      }
    }
  }, [selectedApartmentId, selectedBuildingId, selectedFloor, apartments]);

  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (!selectedBuildingId && !selectedApartmentId) {
      ctx.cameraController.applyPreset(cameraPreset);
    }
  }, [cameraPreset, selectedBuildingId, selectedApartmentId]);

  useEffect(() => {
    if (!paused) {
      resumeLoopRef.current?.();
    }
  }, [paused]);

  return <div ref={containerRef} className="h-full w-full select-none" />;
}
