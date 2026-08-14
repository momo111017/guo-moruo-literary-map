import { describe, expect, it } from 'vitest';
import { validateContent } from './validate-content';
import type { LiteraryMapContent } from './types';

const emptyContent: LiteraryMapContent = {
  periods: [],
  locations: [],
  timelineEvents: [],
  routeSegments: [],
  archiveItems: [],
  sources: [],
};

const validContent: LiteraryMapContent = {
  periods: [{ id: 'period-1', title: '阶段一', startYear: 1892, endYear: 1912 }],
  locations: Array.from({ length: 10 }, (_, index) => ({
    id: `location-${index + 1}`,
    name: `地点 ${index + 1}`,
    modernRegion: '现代行政区',
    coordinates: [104 + index * 0.1, 30] as const,
    periodIds: ['period-1'],
    visits: [{ startYear: 1892, endYear: 1893, summary: '到访摘要' }],
    story: '经核验的地点故事。',
    works: [],
    fieldwork: [],
    mediaIds: [],
    sourceIds: ['source-1'],
    verificationStatus: 'verified' as const,
    isCore: true,
  })),
  timelineEvents: [
    {
      id: 'event-1',
      year: 1892,
      title: '事件一',
      periodId: 'period-1',
      locationIds: ['location-1'],
    },
    {
      id: 'event-2',
      year: 1893,
      title: '事件二',
      periodId: 'period-1',
      locationIds: ['location-2'],
    },
  ],
  routeSegments: [
    {
      id: 'route-1',
      fromId: 'location-1',
      toId: 'location-2',
      periodId: 'period-1',
      startYear: 1892,
      endYear: 1893,
      order: 1,
    },
  ],
  archiveItems: [],
  sources: [
    {
      id: 'source-1',
      title: '来源一',
      publisher: '出版机构',
      citation: '引用信息',
      accessedAt: '2026-08-15',
    },
  ],
};

describe('validateContent', () => {
  it('accepts a complete and internally consistent dataset', () => {
    expect(validateContent(validContent)).toEqual([]);
  });

  it('rejects empty content and a zero-duration route', () => {
    const errors = validateContent({
      ...emptyContent,
      routeSegments: [
        {
          id: 'bad-route',
          fromId: 'a',
          toId: 'b',
          periodId: 'p',
          startYear: 1921,
          endYear: 1921,
          order: 1,
        },
      ],
    });

    expect(errors).toContain('核心地点数量必须为 10—12 个');
    expect(errors).toContain('路线 bad-route 的结束年份必须晚于开始年份');
  });

  it('rejects duplicate IDs in every top-level collection', () => {
    const duplicatePeriod = validContent.periods[0];
    const errors = validateContent({
      ...validContent,
      periods: [duplicatePeriod, duplicatePeriod],
    });

    expect(errors).toContain('periods 中存在重复 ID：period-1');
  });

  it('rejects coordinates outside the supported map extent', () => {
    const errors = validateContent({
      ...validContent,
      locations: validContent.locations.map((location, index) =>
        index === 0 ? { ...location, coordinates: [94, 30] } : location,
      ),
    });

    expect(errors).toContain('地点 location-1 的坐标必须在东经 95°—145°、北纬 8°—50°范围内');
  });

  it('rejects invalid visit years', () => {
    const errors = validateContent({
      ...validContent,
      locations: validContent.locations.map((location, index) =>
        index === 0
          ? { ...location, visits: [{ startYear: 1893, endYear: 1892, summary: '无效到访' }] }
          : location,
      ),
    });

    expect(errors).toContain('地点 location-1 的到访结束年份不得早于开始年份');
  });

  it('rejects missing period, location, source, and media references', () => {
    const errors = validateContent({
      ...validContent,
      locations: validContent.locations.map((location, index) =>
        index === 0
          ? {
              ...location,
              periodIds: ['missing-period'],
              sourceIds: ['missing-source'],
              mediaIds: ['missing-media'],
            }
          : location,
      ),
      timelineEvents: [
        {
          ...validContent.timelineEvents[0],
          periodId: 'missing-period',
          locationIds: ['missing-location'],
        },
      ],
      routeSegments: [
        {
          ...validContent.routeSegments[0],
          periodId: 'missing-period',
          fromId: 'missing-from',
          toId: 'missing-to',
        },
      ],
    });

    expect(errors).toContain('地点 location-1 引用了不存在的阶段 missing-period');
    expect(errors).toContain('事件 event-1 引用了不存在的地点 missing-location');
    expect(errors).toContain('路线 route-1 的起点 missing-from 不存在');
    expect(errors).toContain('地点 location-1 引用了不存在的来源 missing-source');
    expect(errors).toContain('地点 location-1 引用了不存在的媒体 missing-media');
  });

  it('rejects timeline events that are not ordered by year', () => {
    const errors = validateContent({
      ...validContent,
      timelineEvents: [...validContent.timelineEvents].reverse(),
    });

    expect(errors).toContain('时间轴事件必须按年份升序排列');
  });

  it('requires every core location to cite at least one source', () => {
    const errors = validateContent({
      ...validContent,
      locations: validContent.locations.map((location, index) =>
        index === 0 ? { ...location, sourceIds: [] } : location,
      ),
    });

    expect(errors).toContain('核心地点 location-1 至少需要一条资料来源');
  });
});
