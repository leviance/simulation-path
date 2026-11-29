import { Random, type Sampling } from "./math.ts";
import { AreaDistribution } from "./sampler.ts";

// Two separate right triangles with area 1 and 4. The exact same sampler handles the sculptures.
const fixture = new AreaDistribution({
  vertices: [
    { x: 0, y: 0, z: 0 },
    { x: 2, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: 0, z: 0 },
    { x: 4, y: 0, z: 0 },
    { x: 0, y: 2, z: 0 },
  ],
  triangles: [
    [0, 1, 2],
    [3, 4, 5],
  ],
});
export function areaTrial(seed: number, sampling: Sampling) {
  const random = new Random(seed),
    counts = [0, 0];
  const points = Array.from({ length: 1000 }, () => {
    const sample = fixture.sample(random, sampling);
    counts[sample.triangle]++;
    return sample;
  });
  return { counts, points };
}
