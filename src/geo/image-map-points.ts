export const IMAGE_MAP_WIDTH = 1586;
export const IMAGE_MAP_HEIGHT = 992;

const points = {
  'leshan-shawan': [570, 525],
  chengdu: [586, 485],
  chongqing: [665, 515],
  wuhan: [805, 500],
  nanchang: [850, 540],
  guangzhou: [815, 680],
  shanghai: [985, 480],
  beijing: [940, 260],
  fukuoka: [1185, 365],
  okayama: [1260, 350],
  ichikawa: [1360, 335],
} as const satisfies Record<string, readonly [number, number]>;

export function getImageMapPoint(locationId: string): readonly [number, number] | null {
  return points[locationId as keyof typeof points] ?? null;
}
