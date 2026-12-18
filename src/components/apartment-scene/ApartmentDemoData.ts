import {
  ApartmentBuildingConfig,
  ApartmentStatus,
  ApartmentUnit
} from "./ApartmentSceneTypes";

/**
 * ILLUSTRATIVE DEMO / REFERENCE DATA ONLY.
 * Dimensions and unit figures are configurable architectural parameters
 * inspired by modern European multi-storey residential developments.
 * They do NOT represent actual Griha Pravesh inventory or official St. Gallen CAD specs.
 */
export const DEMO_APARTMENT_BUILDINGS: ApartmentBuildingConfig[] = [
  {
    id: "haus-nord",
    name: "Building A — Nord Wing",
    subtitle: "5-Storey Courtyard Residence (Demo)",
    position: [-14.5, 0, -10.5],
    rotationY: 0,
    width: 24,
    depth: 12.6,
    floors: 5,
    groundFloorHeight: 3.6,
    typicalFloorHeight: 3.15,
    topFloorSetback: 1.1,
    baysPerFacade: 3,
    facadeTone: "sand",
    description:
      "Primary 5-storey north residential block featuring recessed corner loggias, cantilevered glass balconies, glazed lobby canopy, and setback terrace apartments.",
    cameraApproach: {
      // Sits firmly inside the open central courtyard (z ~ +4.0, well clear of Building C at z=+8.5)
      buildingOffset: [11.5, 9.5, 14.5],
      floorOffset: [9.5, 6.8, 12.8],
      preferFrontSideSign: 1
    }
  },
  {
    id: "haus-ost",
    name: "Building B — East Pavilion",
    subtitle: "5-Storey Garden & Loggia Block (Demo)",
    position: [15.5, 0, -6.5],
    rotationY: -0.06,
    width: 22,
    depth: 12.4,
    floors: 5,
    groundFloorHeight: 3.6,
    typicalFloorHeight: 3.15,
    topFloorSetback: 1.05,
    baysPerFacade: 3,
    facadeTone: "limestone",
    description:
      "Angled east residential pavilion framing the central landscaped courtyard with deep window reveals, warm interior bays, and private ground-floor garden terraces.",
    cameraApproach: {
      buildingOffset: [-15.0, 11.5, 17.0],
      floorOffset: [-11.5, 7.5, 14.5],
      preferFrontSideSign: 1
    }
  },
  {
    id: "haus-sued",
    name: "Building C — South Terrace",
    subtitle: "4-Storey Boutique Residence (Demo)",
    position: [0.5, 0, 14.5],
    rotationY: 0.02,
    width: 24,
    depth: 12.0,
    floors: 4,
    groundFloorHeight: 3.55,
    typicalFloorHeight: 3.1,
    topFloorSetback: 1.1,
    baysPerFacade: 3,
    facadeTone: "warm-concrete",
    description:
      "4-storey southern block overlooking the pedestrian promenade and tree-lined courtyard, with panoramic sliding doors and rooftop skylight core.",
    cameraApproach: {
      buildingOffset: [15.0, 11.0, 20.5],
      floorOffset: [11.5, 7.5, 16.5],
      preferFrontSideSign: 1
    }
  }
];

const STATUS_PATTERN: ApartmentStatus[] = [
  "available",
  "available",
  "reserved",
  "available",
  "leased",
  "available",
  "reserved",
  "available"
];

function buildDemoApartments(): ApartmentUnit[] {
  const units: ApartmentUnit[] = [];
  let seq = 0;

  DEMO_APARTMENT_BUILDINGS.forEach((bldg, bIdx) => {
    const shortPrefix = bIdx === 0 ? "A" : bIdx === 1 ? "B" : "C";

    for (let floor = 0; floor < bldg.floors; floor++) {
      const isTopFloor = floor === bldg.floors - 1;
      const isGround = floor === 0;
      const baysOnFloor = isTopFloor ? 2 : bldg.baysPerFacade;

      // Front facade units (courtyard-facing) + Back facade units (park/street-facing)
      const sides: ("front" | "back")[] = isTopFloor ? ["front"] : ["front", "back"];

      sides.forEach((side) => {
        for (let bay = 0; bay < baysOnFloor; bay++) {
          const status = STATUS_PATTERN[seq % STATUS_PATTERN.length];
          seq++;

          const unitIndex = bay + 1 + (side === "back" ? baysOnFloor : 0);
          const code = `${shortPrefix}-${floor}0${unitIndex}`;
          const rooms = isTopFloor ? 4.5 : bay === 1 ? 2.5 : 3.5;
          const areaSqM = isTopFloor ? 136 : bay === 1 ? 74 : 98;
          const balconySqM = isTopFloor ? 34 : isGround ? 14 : 16;
          const gardenSqM = isGround ? 28 : 0;

          const orientation: ApartmentUnit["orientation"] =
            bldg.id === "haus-ost"
              ? side === "front"
                ? "West"
                : "East"
              : side === "front"
                ? "South"
                : "North";

          const highlights = [
            isTopFloor
              ? "Wrap-around Setback Sky Terrace"
              : isGround
                ? "Private Ground Garden Patio"
                : "Cantilevered Glass Balcony",
            "Floor-to-Ceiling Recessed Triple Glazing",
            bay === 0 || bay === baysOnFloor - 1
              ? "Corner Dual-Aspect Loggia"
              : "Courtyard-Aligned Living Bay"
          ];

          units.push({
            id: `${bldg.id}-f${floor}-${side}-b${bay}`,
            code,
            buildingId: bldg.id,
            buildingName: bldg.name,
            floorNumber: floor,
            bayIndex: bay,
            facadeSide: side,
            rooms,
            areaSqM,
            balconySqM,
            gardenSqM,
            orientation,
            demoMonthlyChf: isTopFloor ? 3450 : rooms === 3.5 ? 2480 : 1890,
            status,
            hasPlanter: (floor + bay) % 2 === 0,
            isCornerLoggia: !isTopFloor && (bay === 0 || bay === baysOnFloor - 1),
            isSetbackTerrace: isTopFloor,
            highlights
          });
        }
      });
    }
  });

  return units;
}

export const DEMO_APARTMENTS: ApartmentUnit[] = buildDemoApartments();
