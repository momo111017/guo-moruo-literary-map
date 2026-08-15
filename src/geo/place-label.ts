const placeTokens = ['乐山', '成都', '冈山', '福冈', '东京', '上海', '广州', '南昌', '千叶', '市川', '武汉', '重庆', '北京'];

export interface MapLabelPlacement {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

export function getMapPlaceLabel(name: string): string {
  const token = placeTokens.find((candidate) => name.includes(candidate));
  if (token === '市川') return '千叶';
  return token ?? name;
}

export function getPanelPlaceTitle(id: string, name: string): string {
  if (id === 'leshan-shawan') return '乐山·沙湾';

  return name
    .replace('郭沫若故居', '故居')
    .replace('旧制第六高等学校', '旧六高')
    .replace('九州帝国大学', '九州帝大');
}

export function getMapLabelPlacement(id: string): MapLabelPlacement {
  if (id === 'leshan-shawan') return { x: 0, y: 32, anchor: 'middle' };
  if (id === 'chengdu') return { x: -12, y: -13, anchor: 'end' };
  return { x: 12, y: -10, anchor: 'start' };
}
