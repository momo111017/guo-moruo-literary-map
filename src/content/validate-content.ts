import type { LiteraryMapContent } from './types';

const MAP_LONGITUDE_RANGE = [95, 145] as const;
const MAP_LATITUDE_RANGE = [8, 50] as const;

function addDuplicateIdErrors(
  collectionName: string,
  items: ReadonlyArray<{ id: string }>,
  errors: string[],
) {
  const seenIds = new Set<string>();
  const reportedIds = new Set<string>();

  for (const item of items) {
    if (seenIds.has(item.id) && !reportedIds.has(item.id)) {
      errors.push(`${collectionName} 中存在重复 ID：${item.id}`);
      reportedIds.add(item.id);
    }

    seenIds.add(item.id);
  }
}

function isIntegerYear(year: number) {
  return Number.isInteger(year);
}

export function validateContent(content: LiteraryMapContent): string[] {
  const errors: string[] = [];
  const coreLocationCount = content.locations.filter((location) => location.isCore).length;

  if (coreLocationCount < 10 || coreLocationCount > 12) {
    errors.push('核心地点数量必须为 10—12 个');
  }

  addDuplicateIdErrors('periods', content.periods, errors);
  addDuplicateIdErrors('locations', content.locations, errors);
  addDuplicateIdErrors('timelineEvents', content.timelineEvents, errors);
  addDuplicateIdErrors('routeSegments', content.routeSegments, errors);
  addDuplicateIdErrors('archiveItems', content.archiveItems, errors);
  addDuplicateIdErrors('sources', content.sources, errors);

  const periodIds = new Set(content.periods.map((period) => period.id));
  const locationIds = new Set(content.locations.map((location) => location.id));
  const archiveItemIds = new Set(content.archiveItems.map((item) => item.id));
  const sourceIds = new Set(content.sources.map((source) => source.id));
  const periodsById = new Map(content.periods.map((period) => [period.id, period]));

  for (const period of content.periods) {
    if (!isIntegerYear(period.startYear) || !isIntegerYear(period.endYear)) {
      errors.push(`阶段 ${period.id} 的年份必须为整数`);
    } else if (period.endYear < period.startYear) {
      errors.push(`阶段 ${period.id} 的结束年份不得早于开始年份`);
    }
  }

  for (const location of content.locations) {
    const [longitude, latitude] = location.coordinates;
    const coordinatesAreValid =
      Number.isFinite(longitude) &&
      Number.isFinite(latitude) &&
      longitude >= MAP_LONGITUDE_RANGE[0] &&
      longitude <= MAP_LONGITUDE_RANGE[1] &&
      latitude >= MAP_LATITUDE_RANGE[0] &&
      latitude <= MAP_LATITUDE_RANGE[1];

    if (!coordinatesAreValid) {
      errors.push(
        `地点 ${location.id} 的坐标必须在东经 95°—145°、北纬 8°—50°范围内`,
      );
    }

    for (const periodId of location.periodIds) {
      if (!periodIds.has(periodId)) {
        errors.push(`地点 ${location.id} 引用了不存在的阶段 ${periodId}`);
      }
    }

    for (const visit of location.visits) {
      if (!isIntegerYear(visit.startYear) || !isIntegerYear(visit.endYear)) {
        errors.push(`地点 ${location.id} 的到访年份必须为整数`);
      } else if (visit.endYear < visit.startYear) {
        errors.push(`地点 ${location.id} 的到访结束年份不得早于开始年份`);
      }
    }

    for (const sourceId of location.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(`地点 ${location.id} 引用了不存在的来源 ${sourceId}`);
      }
    }

    for (const mediaId of location.mediaIds) {
      if (!archiveItemIds.has(mediaId)) {
        errors.push(`地点 ${location.id} 引用了不存在的媒体 ${mediaId}`);
      }
    }

    if (location.isCore && location.sourceIds.length === 0) {
      errors.push(`核心地点 ${location.id} 至少需要一条资料来源`);
    }
  }

  for (const event of content.timelineEvents) {
    if (!isIntegerYear(event.year)) {
      errors.push(`事件 ${event.id} 的年份必须为整数`);
    }

    if (!periodIds.has(event.periodId)) {
      errors.push(`事件 ${event.id} 引用了不存在的阶段 ${event.periodId}`);
    } else {
      const period = periodsById.get(event.periodId);
      if (period && (event.year < period.startYear || event.year > period.endYear)) {
        errors.push(`事件 ${event.id} 的年份不在阶段 ${event.periodId} 范围内`);
      }
    }

    for (const locationId of event.locationIds) {
      if (!locationIds.has(locationId)) {
        errors.push(`事件 ${event.id} 引用了不存在的地点 ${locationId}`);
      }
    }
  }

  for (let index = 1; index < content.timelineEvents.length; index += 1) {
    if (content.timelineEvents[index - 1].year > content.timelineEvents[index].year) {
      errors.push('时间轴事件必须按年份升序排列');
      break;
    }
  }

  for (const route of content.routeSegments) {
    if (!locationIds.has(route.fromId)) {
      errors.push(`路线 ${route.id} 的起点 ${route.fromId} 不存在`);
    }

    if (!locationIds.has(route.toId)) {
      errors.push(`路线 ${route.id} 的终点 ${route.toId} 不存在`);
    }

    if (!periodIds.has(route.periodId)) {
      errors.push(`路线 ${route.id} 引用了不存在的阶段 ${route.periodId}`);
    }

    if (!isIntegerYear(route.startYear) || !isIntegerYear(route.endYear)) {
      errors.push(`路线 ${route.id} 的年份必须为整数`);
    } else if (route.endYear <= route.startYear) {
      errors.push(`路线 ${route.id} 的结束年份必须晚于开始年份`);
    }

    if (!Number.isInteger(route.order) || route.order < 1) {
      errors.push(`路线 ${route.id} 的顺序必须为正整数`);
    }
  }

  return errors;
}
