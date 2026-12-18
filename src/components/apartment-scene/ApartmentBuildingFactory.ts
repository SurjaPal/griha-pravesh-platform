import * as THREE from "three";
import {
  ApartmentBuildingConfig,
  ApartmentUnit,
  BuiltBuildingHandles,
  BuiltFloorHandles,
  PickingUserData
} from "./ApartmentSceneTypes";
import { ApartmentMaterialLibrary } from "./ApartmentMaterials";
import {
  createApartmentFacadeBay,
  createApartmentInteriorUnit,
  createBalconyAssembly,
  createFloorCoreAndCorridor,
  createRecessedWindowBay,
  FacadeGeometryCache
} from "./ApartmentFacadeFactory";

function makeBox(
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

/**
 * Builds a complete multi-storey modern European residential apartment building
 * with configurable footprint & floor counts, ground-floor glazed entrance lobby
 * + canopy, central stairwell/lift core, repeatable articulated floors with real
 * open-top cutaway apartment interiors, rooftop parapet, and interactive hit-volumes.
 */
export function buildApartmentBuilding(
  config: ApartmentBuildingConfig,
  apartments: ApartmentUnit[],
  mats: ApartmentMaterialLibrary,
  geos: FacadeGeometryCache
): BuiltBuildingHandles {
  const root = new THREE.Group();
  root.position.set(...config.position);
  root.rotation.y = config.rotationY;

  const shellMats = mats.createBuildingShellMaterialSet();
  const occluderMaterials: THREE.Material[] = [...shellMats.all];
  const floorsMap = new Map<number, BuiltFloorHandles>();
  let currentY = 0;

  // Ground Entrance Stone Plinth Base (sits beneath floor 0)
  root.add(
    makeBox(
      geos.unitBox,
      shellMats.plinth,
      config.width + 0.35,
      0.28,
      config.depth + 0.35,
      0,
      0.14,
      0
    )
  );
  currentY = 0.28;

  for (let floorNum = 0; floorNum < config.floors; floorNum++) {
    const isGround = floorNum === 0;
    const isTopFloor = floorNum === config.floors - 1;
    const floorH = isGround ? config.groundFloorHeight : config.typicalFloorHeight;
    const inset = isTopFloor ? config.topFloorSetback : 0;
    const fWidth = config.width - inset * 2;
    const fDepth = config.depth - inset * 2;

    const floorMats = mats.createFloorMaterialSet(config.facadeTone);
    occluderMaterials.push(...floorMats.all);

    const floorGroup = new THREE.Group();
    floorGroup.position.y = currentY;
    floorGroup.userData = {
      kind: "floor",
      buildingId: config.id,
      floorNumber: floorNum
    } satisfies PickingUserData;

    const ceilingGroup = new THREE.Group();
    floorGroup.add(ceilingGroup);

    const hitMeshes: THREE.Mesh[] = [];
    const apartmentVisualBounds = new Map<
      string,
      { box: THREE.Box3; center: THREE.Vector3 }
    >();

    // Floor structural slab + crisp horizontal stringcourse band
    const slabThickness = 0.24;
    floorGroup.add(
      makeBox(
        geos.unitBox,
        floorMats.slabBand,
        fWidth + 0.14,
        slabThickness,
        fDepth + 0.14,
        0,
        slabThickness / 2,
        0
      )
    );

    const interiorCoreY = slabThickness;
    const wallH = floorH - slabThickness;

    // Central Corridor & Stair/Lift Core (open-top cutaway compatible!)
    const corridorDepth = isTopFloor ? 1.5 : 1.8;
    const coreGroup = createFloorCoreAndCorridor(
      {
        floorWidth: fWidth,
        corridorDepth,
        wallHeight: wallH
      },
      mats,
      geos
    );
    coreGroup.position.set(0, interiorCoreY, 0);
    floorGroup.add(coreGroup);

    // Glazed Entrance Lobby + Projecting Steel & Glass Canopy on Ground Front (+Z)
    if (isGround) {
      const lobbyW = 3.6;
      const lobbyGroup = new THREE.Group();
      lobbyGroup.position.set(0, interiorCoreY, fDepth / 2 + 0.02);

      // Recessed dark-framed double lobby doors
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.darkMetalFrame,
          lobbyW,
          wallH - 0.25,
          0.2,
          0,
          (wallH - 0.25) / 2,
          -0.08
        )
      );
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.glassWindow,
          lobbyW - 0.24,
          wallH - 0.45,
          0.04,
          0,
          (wallH - 0.25) / 2,
          0.01,
          false,
          false
        )
      );
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.darkMetalFrame,
          0.08,
          wallH - 0.3,
          0.14,
          0,
          (wallH - 0.25) / 2,
          0.02
        )
      );

      // Lobby interior vestibule floor + side walls leading to central core
      const vestibuleDepth = Math.max(2.0, fDepth / 2 - corridorDepth / 2);
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.interiorTileFloor,
          lobbyW - 0.2,
          0.06,
          vestibuleDepth,
          0,
          0.03,
          -vestibuleDepth / 2 - 0.05,
          false,
          true
        )
      );
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.interiorWarmGlow,
          lobbyW * 0.55,
          0.28,
          0.06,
          0,
          wallH * 0.72,
          -vestibuleDepth + 0.12,
          false,
          false
        )
      );

      // Projecting Steel & Glass Entrance Canopy
      const canopyDepth = 2.1;
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.handrailMetal,
          lobbyW + 0.7,
          0.09,
          canopyDepth,
          0,
          wallH - 0.45,
          canopyDepth / 2
        )
      );
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.glassCanopy,
          lobbyW + 0.5,
          0.04,
          canopyDepth - 0.16,
          0,
          wallH - 0.41,
          canopyDepth / 2,
          false,
          false
        )
      );
      [-1, 1].forEach((sideSign) => {
        const rod = makeBox(
          geos.unitBox,
          mats.handrailMetal,
          0.035,
          0.035,
          2.2,
          sideSign * (lobbyW / 2 + 0.1),
          wallH + 0.05,
          canopyDepth * 0.45
        );
        rod.rotation.x = 0.48;
        lobbyGroup.add(rod);
      });
      lobbyGroup.add(
        makeBox(
          geos.unitBox,
          mats.sidewalkPaver,
          lobbyW + 1.4,
          0.14,
          2.4,
          0,
          -0.07,
          1.2
        )
      );
      floorGroup.add(lobbyGroup);
    }

    // Setback top floor wrap-around sky terrace deck + perimeter glass balustrade
    if (isTopFloor && inset > 0.2) {
      const prevW = config.width;
      const prevD = config.depth;
      floorGroup.add(
        makeBox(
          geos.unitBox,
          floorMats.balconySlab,
          prevW + 0.04,
          0.16,
          prevD + 0.04,
          0,
          0.08,
          0
        )
      );
      const terraceRail = createBalconyAssembly(
        {
          width: prevW - 0.1,
          depth: inset + 0.02,
          slabThickness: 0.08,
          railingHeight: 1.05,
          hasPlanter: true
        },
        mats,
        floorMats,
        geos
      );
      terraceRail.position.set(0, 0.08, fDepth / 2);
      floorGroup.add(terraceRail);
    }

    // Build Front (+Z) & Back (-Z) Apartment Bays + True Cutaway Interiors
    const floorApts = apartments.filter(
      (a) => a.buildingId === config.id && a.floorNumber === floorNum
    );
    const frontApts = floorApts
      .filter((a) => a.facadeSide === "front")
      .sort((a, b) => a.bayIndex - b.bayIndex);
    const backApts = floorApts
      .filter((a) => a.facadeSide === "back")
      .sort((a, b) => a.bayIndex - b.bayIndex);

    const aptDepth = isTopFloor
      ? fDepth - 0.45
      : Math.max(3.4, fDepth / 2 - corridorDepth / 2);

    const buildSideBays = (sideApts: ApartmentUnit[], side: "front" | "back") => {
      if (sideApts.length === 0) return;
      const numBays = sideApts.length;
      const lobbyReserve = isGround && side === "front" ? 4.0 : 0;
      const usableW = fWidth - lobbyReserve;
      const bayW = usableW / numBays;

      sideApts.forEach((apt, idx) => {
        let localX = -fWidth / 2 + bayW * (idx + 0.5);
        if (lobbyReserve > 0) {
          if (numBays === 3) {
            if (idx === 0) localX = -fWidth / 2 + bayW * 0.5;
            else if (idx === 1) localX = -fWidth / 2 + bayW * 1.5;
            else localX = fWidth / 2 - bayW * 0.5;
          } else {
            const half = Math.floor(numBays / 2);
            localX =
              idx < half
                ? -fWidth / 2 + bayW * (idx + 0.5)
                : fWidth / 2 - bayW * (numBays - idx - 0.5);
          }
        }

        const facadeZ = side === "front" ? fDepth / 2 : -fDepth / 2;

        // 1. Exterior Facade Bay (Recessed Windows, Frames, Mullions, 3D Balcony)
        const bayGroup = createApartmentFacadeBay(
          {
            bayWidth: bayW,
            floorHeight: wallH,
            isGround,
            hasBalcony: !isTopFloor,
            hasPlanter: apt.hasPlanter,
            isCornerLeft: idx === 0,
            isCornerRight: idx === numBays - 1,
            isCornerLoggia: apt.isCornerLoggia
          },
          mats,
          floorMats,
          geos
        );
        bayGroup.position.set(localX, interiorCoreY, facadeZ);
        if (side === "back") {
          bayGroup.rotation.y = Math.PI;
        }
        floorGroup.add(bayGroup);

        // 2. Partitioned Cutaway Apartment Interior aligned behind this facade bay
        const { interiorGroup, ceilingMesh } = createApartmentInteriorUnit(
          {
            bayWidth: bayW,
            aptDepth,
            wallHeight: wallH,
            wallThickness: 0.36
          },
          mats,
          geos
        );
        interiorGroup.position.set(localX, interiorCoreY, facadeZ);
        ceilingMesh.position.x += localX;
        ceilingMesh.position.y += interiorCoreY;
        ceilingMesh.position.z =
          side === "front" ? facadeZ + ceilingMesh.position.z : facadeZ - ceilingMesh.position.z;

        if (side === "back") {
          interiorGroup.rotation.y = Math.PI;
        }
        floorGroup.add(interiorGroup);
        ceilingGroup.add(ceilingMesh);

        // 3. Interactive Apartment Hit-Volume
        const hitDepth = isTopFloor ? fDepth * 0.72 : aptDepth + 1.85;
        const hitZ =
          side === "front"
            ? fDepth / 2 - hitDepth / 2 + 1.65
            : -fDepth / 2 + hitDepth / 2 - 1.65;

        const hitGeo = new THREE.BoxGeometry(bayW - 0.16, wallH - 0.08, hitDepth);
        const hitMat = new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.position.set(localX, interiorCoreY + wallH / 2, hitZ);
        hitMesh.userData = {
          kind: "apartment",
          buildingId: config.id,
          floorNumber: floorNum,
          apartmentId: apt.id
        } satisfies PickingUserData;
        floorGroup.add(hitMesh);
        hitMeshes.push(hitMesh);

        const localBox = new THREE.Box3().setFromCenterAndSize(
          new THREE.Vector3(localX, currentY + interiorCoreY + wallH / 2, hitZ),
          new THREE.Vector3(bayW - 0.16, wallH - 0.06, hitDepth)
        );
        apartmentVisualBounds.set(apt.id, {
          box: localBox,
          center: localBox.getCenter(new THREE.Vector3())
        });
      });

      if (lobbyReserve > 0) {
        floorGroup.add(
          makeBox(
            geos.unitBox,
            shellMats.plinth,
            lobbyReserve,
            0.35,
            0.38,
            0,
            interiorCoreY + wallH - 0.17,
            fDepth / 2 - 0.19
          )
        );
      }
    };

    buildSideBays(frontApts, "front");
    buildSideBays(backApts, "back");

    // Top setback floor rear solid/windowed wall when only front penthouse units exist
    if (isTopFloor && backApts.length === 0) {
      const rearWin = createRecessedWindowBay(
        {
          bayWidth: Math.max(4, fWidth - 0.72),
          floorHeight: wallH,
          openingWidth: Math.min(4.2, fWidth * 0.25),
          openingHeight: wallH - 0.85,
          sillHeight: 0.48,
          wallThickness: 0.36,
          recessDepth: 0.22,
          hasTransom: true,
          includeInterior: false
        },
        mats,
        floorMats,
        geos
      );
      rearWin.position.set(0, interiorCoreY, -fDepth / 2);
      rearWin.rotation.y = Math.PI;
      floorGroup.add(rearWin);
    }

    // Left (-X) & Right (+X) Gable End Facades (sized inside front/back walls to prevent coplanar corner overlap)
    [-1, 1].forEach((sideSign) => {
      const sideBay = createRecessedWindowBay(
        {
          bayWidth: Math.max(4, fDepth - 0.72),
          floorHeight: wallH,
          openingWidth: 2.2,
          openingHeight: isGround ? wallH - 0.9 : wallH - 0.85,
          sillHeight: 0.48,
          wallThickness: 0.36,
          recessDepth: 0.22,
          hasTransom: true,
          includeInterior: false
        },
        mats,
        floorMats,
        geos
      );
      sideBay.position.set(sideSign * (fWidth / 2 - 0.005), interiorCoreY, 0);
      sideBay.rotation.y = sideSign * (Math.PI / 2);
      floorGroup.add(sideBay);
    });

    root.add(floorGroup);
    floorsMap.set(floorNum, {
      floorNumber: floorNum,
      group: floorGroup,
      ceilingGroup,
      hitMeshes,
      apartmentVisualBounds,
      materialsToFade: floorMats.all
    });

    currentY += floorH;
  }

  // Rooftop Parapet, Coping, Stair-Core Skylight & Architectural Louver Screen
  const topW = config.width - config.topFloorSetback * 2;
  const topD = config.depth - config.topFloorSetback * 2;
  const roofGroup = new THREE.Group();
  roofGroup.position.y = currentY;

  roofGroup.add(
    makeBox(geos.unitBox, shellMats.roofCoping, topW + 0.16, 0.24, topD + 0.16, 0, 0.12, 0)
  );
  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.roofMembrane,
      topW - 0.55,
      0.08,
      topD - 0.55,
      0,
      0.26,
      0,
      false,
      true
    )
  );

  const parapetH = 0.58;
  const parapetT = 0.26;
  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.plinth,
      topW,
      parapetH,
      parapetT,
      0,
      0.24 + parapetH / 2,
      topD / 2 - parapetT / 2
    )
  );
  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.plinth,
      topW,
      parapetH,
      parapetT,
      0,
      0.24 + parapetH / 2,
      -topD / 2 + parapetT / 2
    )
  );
  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.plinth,
      parapetT,
      parapetH,
      topD - parapetT * 2,
      -topW / 2 + parapetT / 2,
      0.24 + parapetH / 2,
      0
    )
  );
  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.plinth,
      parapetT,
      parapetH,
      topD - parapetT * 2,
      topW / 2 - parapetT / 2,
      0.24 + parapetH / 2,
      0
    )
  );

  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.roofCoping,
      topW + 0.08,
      0.05,
      parapetT + 0.08,
      0,
      0.24 + parapetH + 0.025,
      topD / 2 - parapetT / 2
    )
  );
  roofGroup.add(
    makeBox(
      geos.unitBox,
      shellMats.roofCoping,
      topW + 0.08,
      0.05,
      parapetT + 0.08,
      0,
      0.24 + parapetH + 0.025,
      -topD / 2 + parapetT / 2
    )
  );

  // Central Lift/Staircase Overrun + Skylight Glazing
  roofGroup.add(makeBox(geos.unitBox, shellMats.plinth, 3.8, 1.15, 3.0, 0, 0.24 + 0.575, 0));
  roofGroup.add(
    makeBox(geos.unitBox, mats.glassCanopy, 3.2, 0.14, 2.4, 0, 0.24 + 1.18, 0, false, false)
  );
  roofGroup.add(
    makeBox(
      geos.unitBox,
      mats.darkMetalFrame,
      4.2,
      0.85,
      2.2,
      -topW * 0.25,
      0.24 + 0.425,
      -topD * 0.15
    )
  );

  root.add(roofGroup);

  root.updateMatrixWorld(true);
  const boundingBox = new THREE.Box3().setFromObject(root);
  const center = boundingBox.getCenter(new THREE.Vector3());

  return {
    config,
    group: root,
    roofGroup,
    floors: floorsMap,
    occluderMaterials,
    boundingBox,
    center
  };
}
