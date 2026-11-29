import type { Grid } from "./model.ts";

// Cùng thứ tự và màu với colorFor(Cell) trong C++: Empty, Wall, Sand, Water.
const palette = [
  [11, 17, 28],
  [80, 96, 116],
  [229, 192, 123],
  [65, 157, 220],
] as const;
const movedColor = [240, 112, 142] as const;

export function encodeRgba(grid: Grid, pixels: Uint8ClampedArray, showMoved = false) {
  if (pixels.length !== grid.cells.length * 4) throw new Error("RGBA buffer không khớp lưới.");
  for (let i = 0; i < grid.cells.length; ++i) {
    const color = showMoved && grid.moved[i] !== 0 ? movedColor : palette[grid.cells[i]];
    pixels[4 * i] = color[0];
    pixels[4 * i + 1] = color[1];
    pixels[4 * i + 2] = color[2];
    pixels[4 * i + 3] = 255;
  }
}
