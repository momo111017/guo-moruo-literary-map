export const IMAGE_MAP_WIDTH = 1586;
export const IMAGE_MAP_HEIGHT = 992;

const points = {
  'leshan-shawan': [570, 548],
  chengdu: [586, 514],
  chongqing: [665, 548],
  wuhan: [805, 535],
  nanchang: [850, 575],
  guangzhou: [815, 681],
  shanghai: [985, 505],
  beijing: [940, 292],
  fukuoka: [1135, 457],
  okayama: [1210, 414],
  ichikawa: [1322, 348],
} as const satisfies Record<string, readonly [number, number]>;

export function getImageMapPoint(locationId: string): readonly [number, number] | null {
  return points[locationId as keyof typeof points] ?? null;
}
