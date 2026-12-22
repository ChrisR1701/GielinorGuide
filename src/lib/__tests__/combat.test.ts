import { describe, expect, it } from 'vitest';
import {
  calculateCombatLevel,
  calculateTotalLevel,
  createBaseSkills,
  levelForXp,
  xpForLevel,
} from '../combat';

describe('OSRS combat and XP math', () => {
  it('computes combat level 3 and total level 33 for a fresh 24-skill account', () => {
    const fresh = createBaseSkills();
    expect(calculateCombatLevel(fresh)).toBe(3);
    expect(calculateTotalLevel(fresh)).toBe(33);
  });

  it('computes combat level 126 for a maxed account', () => {
    const maxed = createBaseSkills({
      attack: 99,
      strength: 99,
      defence: 99,
      hitpoints: 99,
      ranged: 99,
      prayer: 99,
      magic: 99,
    });
    expect(calculateCombatLevel(maxed)).toBe(126);
  });

  it('computes accurate XP thresholds for key levels', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(99)).toBe(13_034_431);
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(13_034_431)).toBe(99);
    expect(levelForXp(737_627)).toBe(70);
  });
});
