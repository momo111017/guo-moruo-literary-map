import { describe, expect, it } from 'vitest';
import { chooseObservedSection } from './section-navigation';

describe('section navigation', () => {
  it('keeps a clicked target locked during smooth scrolling', () => {
    expect(chooseObservedSection([{ id: 'map', ratio: 0.8 }], 'about')).toBe('about');
  });

  it('chooses the most visible section when unlocked', () => {
    expect(chooseObservedSection([
      { id: 'map', ratio: 0.1 },
      { id: 'archive', ratio: 0.7 },
    ], null)).toBe('archive');
  });

  it('returns null when no section has a positive visible ratio', () => {
    expect(chooseObservedSection([
      { id: 'map', ratio: 0 },
      { id: 'archive', ratio: 0 },
    ], null)).toBeNull();
  });
});
