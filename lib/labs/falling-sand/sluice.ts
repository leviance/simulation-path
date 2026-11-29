import { Cell, type Grid } from "./model.ts";

const mapWidth = 512;
const mapHeight = 320;
const gateLeft = 163,
  gateRight = 170,
  gateTop = 57,
  gateBottom = 140;

// Hàng đầu tiên chứa tường: thành trái → hồ → hai bậc → bể hứng → thành phải.
function trayFloor(x: number) {
  if (x < 16) return 64;
  if (x < 210) return 140;
  if (x < 256) return 180;
  if (x < 302) return 220;
  if (x < 492) return 272;
  return 204;
}

export function isGate(x: number, y: number) {
  return x >= gateLeft && x < gateRight && y >= gateTop && y < gateBottom;
}

export function fillSluice(grid: Grid) {
  for (let x = 0; x < grid.width; ++x) {
    const mapX = Math.trunc((x * mapWidth) / grid.width);
    const floor = trayFloor(mapX);
    const pileTop = 222 + Math.abs(mapX - 410);
    for (let y = 0; y < grid.height; ++y) {
      const mapY = Math.trunc((y * mapHeight) / grid.height);
      const i = y * grid.width + x;
      if (mapY >= floor || isGate(mapX, mapY)) grid.cells[i] = Cell.Wall;
      else if (mapX < gateLeft && mapY >= 76) grid.cells[i] = Cell.Water;
      else if (mapX >= 302 && mapY >= pileTop) grid.cells[i] = Cell.Sand;
    }
  }
}

// Một lần mở chỉ có thể sửa chính hình chữ nhật chứa cửa, không xóa sàn hay cát/nước.
export function releaseSluice(grid: Grid) {
  const firstX = Math.ceil((gateLeft * grid.width) / mapWidth);
  const endX = Math.ceil((gateRight * grid.width) / mapWidth);
  const firstY = Math.ceil((gateTop * grid.height) / mapHeight);
  const endY = Math.ceil((gateBottom * grid.height) / mapHeight);
  let removed = 0;
  for (let y = firstY; y < endY; ++y) {
    for (let x = firstX; x < endX; ++x) {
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
