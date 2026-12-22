import { SKILL_NAMES, type SkillMap, type SkillName } from '../types/osrs';

/**
 * Standard OSRS XP table for levels 1-99.
 */
const XP_TABLE: number[] = (() => {
  const table = [0, 0]; // index 1 = 0 XP
  let points = 0;
  for (let level = 1; level < 99; level++) {
    points += Math.floor(level + 300 * Math.pow(2, level / 7));
    table.push(Math.floor(points / 4));
  }
  return table;
})();

export function xpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(99, Math.floor(level)));
  return XP_TABLE[clamped] ?? 0;
}

export function levelForXp(xp: number): number {
  if (xp <= 0) return 1;
  for (let level = 99; level >= 1; level--) {
    if (xp >= XP_TABLE[level]) return level;
  }
  return 1;
}

/**
 * Official OSRS Combat Level formula.
 */
export function calculateCombatLevel(skills: SkillMap): number {
  const defence = skills.defence.level;
  const hitpoints = skills.hitpoints.level;
  const prayer = skills.prayer.level;
  const attack = skills.attack.level;
  const strength = skills.strength.level;
  const ranged = skills.ranged.level;
  const magic = skills.magic.level;

  const base = 0.25 * (defence + hitpoints + Math.floor(prayer / 2));
  const melee = 0.325 * (attack + strength);
  const range = 0.325 * Math.floor(ranged * 1.5);
  const mage = 0.325 * Math.floor(magic * 1.5);

  return Math.floor(base + Math.max(melee, range, mage));
}

export function calculateTotalLevel(skills: SkillMap): number {
  return SKILL_NAMES.reduce((sum, name) => sum + skills[name].level, 0);
}

export function createBaseSkills(overrides?: Partial<Record<SkillName, number>>): SkillMap {
  const skills = {} as SkillMap;
  for (const name of SKILL_NAMES) {
    const defaultLevel = name === 'hitpoints' ? 10 : 1;
    const level = Math.max(1, Math.min(99, overrides?.[name] ?? defaultLevel));
    skills[name] = { level, xp: xpForLevel(level) };
  }
  return skills;
}
