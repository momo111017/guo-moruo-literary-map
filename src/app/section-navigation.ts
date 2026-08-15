export const SECTION_IDS = ['map', 'archive', 'about'] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export interface SectionVisibility {
  id: SectionId;
  ratio: number;
}

export function chooseObservedSection(
  entries: SectionVisibility[],
  lockedTarget: SectionId | null,
): SectionId | null {
  if (lockedTarget) return lockedTarget;
  return [...entries]
    .filter((entry) => entry.ratio > 0)
    .sort((a, b) => b.ratio - a.ratio)[0]?.id ?? null;
}
