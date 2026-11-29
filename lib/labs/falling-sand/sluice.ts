import { Cell, type Grid } from "./model.ts";

// These are cell coordinates, not pixels. See the 512 × 320 cross-section in
// the native sluice.hpp; the recorded native tick fixtures guard their parity.
const cliffProfile: readonly (readonly [number, number])[] = [
  [0, 45],
  [14, 45],
  [25, 67],
  [33, 75],
  [44, 125],
  [54, 136],
  [104, 147],
  [149, 142],
  [167, 139],
  [180, 142],
  [200, 151],
  [210, 152],
  [211, 170],
  [227, 171],
  [247, 184],
  [254, 184],
  [255, 211],
  [271, 213],
  [292, 224],
  [301, 224],
  [302, 248],
  [321, 250],
  [344, 264],
  [371, 275],
  [410, 276],
  [434, 269],
  [451, 251],
  [461, 228],
  [476, 222],
  [477, 194],
  [492, 181],
  [501, 165],
  [511, 164],
];

const mapWidth = 512;
const mapHeight = 320;
const gateLeft = 163,
  gateRight = 170,
  gateTop = 57,
  gateBottom = 142;

function floorAt(x: number) {
  for (let i = 1; i < cliffProfile.length; ++i) {
    const [x1, y1] = cliffProfile[i - 1];
    const [x2, y2] = cliffProfile[i];
    if (x <= x2) return y1 + Math.trunc(((y2 - y1) * (x - x1)) / (x2 - x1));
  }
  return cliffProfile[cliffProfile.length - 1][1];
}

const floorByX = Int16Array.from({ length: mapWidth }, (_, x) => floorAt(x));

/** The frame above the opening and the rock under it are never part of the gate. */
export function isGate(mapX: number, mapY: number) {
  return (
    mapX >= gateLeft &&
    mapX < gateRight &&
    mapY >= gateTop &&
    mapY < gateBottom &&
    mapY < floorByX[mapX]
  );
}

export function isGantry(mapX: number, mapY: number) {
  return mapX >= 153 && mapX < 179 && mapY >= 53 && mapY < 57;
}

export function fillSluice(grid: Grid) {
  for (let x = 0; x < grid.width; ++x) {
    const mapX = Math.trunc((x * mapWidth) / grid.width);
    const floorY = floorByX[mapX];
    const duneY = 201 + Math.trunc((Math.abs(mapX - 381) * 3) / 4);
    for (let y = 0; y < grid.height; ++y) {
      const mapY = Math.trunc((y * mapHeight) / grid.height);
      const i = y * grid.width + x;
      if (mapY >= floorY || isGate(mapX, mapY) || isGantry(mapX, mapY)) grid.cells[i] = Cell.Wall;
      else if (mapX < gateLeft && mapY >= 76) grid.cells[i] = Cell.Water;
      else if (mapX >= 300 && mapX < 471 && mapY >= duneY) grid.cells[i] = Cell.Sand;
    }
  }
}

// Release only the cells that still contain wall. Sand/water painted over the
// gate and the adjoining rock bed survive. No tick runs inside this edit.
export function releaseSluice(grid: Grid) {
  let removed = 0;
  for (
    let x = Math.ceil((gateLeft * grid.width) / mapWidth);
    x < Math.ceil((gateRight * grid.width) / mapWidth);
    ++x
  ) {
    const mapX = Math.trunc((x * mapWidth) / grid.width);
    const bottom = Math.min(floorByX[mapX], gateBottom);
    for (
      let y = Math.ceil((gateTop * grid.height) / mapHeight);
      y < Math.ceil((bottom * grid.height) / mapHeight);
      ++y
    ) {
      const i = y * grid.width + x;
      if (grid.cells[i] === Cell.Wall) {
        grid.cells[i] = Cell.Empty;
        ++removed;
      }
    }
  }
  return removed;
}

export function waterInBasin(grid: Grid) {
  let water = 0;
  const firstColumn = Math.ceil((302 * grid.width) / mapWidth);
  const firstRow = Math.ceil((224 * grid.height) / mapHeight);
  for (let y = firstRow; y < grid.height; ++y) {
    const offset = y * grid.width;
    for (let x = firstColumn; x < grid.width; ++x) {
      if (grid.cells[offset + x] === Cell.Water) ++water;
    }
  }
  return water;
}
