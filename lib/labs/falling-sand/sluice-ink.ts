import { Cell, type Grid } from "./model.ts";
import { isGate, isGantry } from "./sluice.ts";

type RGB = readonly [number, number, number];
const ink: readonly RGB[] = [
  [38, 54, 73],
  [51, 69, 88],
  [75, 84, 99],
  [107, 101, 108],
  [151, 122, 117],
  [191, 148, 128],
  [210, 169, 143], // 0..6: empty air, lighter towards the floor
  [95, 65, 70],
  [125, 75, 70],
  [146, 85, 72],
  [164, 104, 79],
  [182, 119, 88],
  [223, 161, 113], // 7..12: sandstone, final tone for an exposed rock face
  [202, 145, 62],
  [225, 169, 71],
  [241, 189, 83],
  [255, 213, 125], // sand
  [26, 115, 146],
  [34, 145, 169],
  [51, 164, 179],
  [136, 225, 215], // water
  [109, 74, 39],
  [216, 160, 76],
  [255, 216, 131], // the removable metal gate
];

/** Bake color choices once. Motion comes exclusively from Cell values, never from a timer. */
export class SluiceInk {
  readonly width: number;
  readonly height: number;
  private readonly colors: Uint8Array;
  private readonly gate: Uint8Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.colors = new Uint8Array(width * height * 4);
    this.gate = new Uint8Array(width * height);
    for (let y = 0; y < height; ++y) {
      const mapY = Math.trunc((y * 320) / height);
      for (let x = 0; x < width; ++x) {
        const mapX = Math.trunc((x * 512) / width);
        const i = y * width + x;
        this.colors[4 * i + Cell.Empty] = Math.min(6, Math.floor(mapY / 36));
        const strata = Math.floor((mapY + 3 * Math.sin(mapX / 32) + mapX / 26) / 5);
        this.colors[4 * i + Cell.Wall] = 7 + (strata % 9 < 5 ? 2 : strata % 5);
        const grain = (Math.imul(mapX + 5, 47) ^ Math.imul(mapY + 19, 73)) >>> 0;
        this.colors[4 * i + Cell.Sand] = 13 + (grain % 3);
        this.colors[4 * i + Cell.Water] = mapY < 118 ? 19 : mapY < 195 ? 18 : 17;
        if (isGantry(mapX, mapY)) this.gate[i] = 21;
        else if (isGate(mapX, mapY)) this.gate[i] = mapX % 6 === 1 || mapY % 11 === 2 ? 23 : 22;
      }
    }
  }

  write(grid: Grid, pixels: Uint8ClampedArray, gateOpen: boolean) {
    if (
      grid.width !== this.width ||
      grid.height !== this.height ||
      pixels.length !== grid.cells.length * 4
    )
      throw new Error("Ảnh cắt ngang không khớp kích thước lưới.");
    const { cells, width } = grid;
    for (let i = 0; i < cells.length; ++i) {
      const material = cells[i];
      let color = this.colors[4 * i + material];
      const surface = i >= width && cells[i - width] === Cell.Empty;
      if (material === Cell.Wall) {
        const gateColor = this.gate[i];
        if (gateColor && (!gateOpen || gateColor === 21)) color = gateColor;
        else if (surface) color = 12;
      } else if (surface && material === Cell.Sand) color = 16;
      else if (surface && material === Cell.Water) color = 20;
      const rgb = ink[color];
      pixels[4 * i] = rgb[0];
      pixels[4 * i + 1] = rgb[1];
      pixels[4 * i + 2] = rgb[2];
      pixels[4 * i + 3] = 255;
    }
  }
}
