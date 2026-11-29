import { describe, it, expect } from 'vitest';
import { CORE_COMPETENCIES, VERTICAL_ROLES } from '../db/seedData.js';
import { NON_PUNITIVE_NOTICE, PROFICIENCY_LEVELS } from '@competency/shared';

describe('Phase 1 Competency Framework Seed & Standards', () => {
  it('defines 8 core competencies with Levels 1 to 4 behavioural indicators', () => {
    expect(CORE_COMPETENCIES).toHaveLength(8);
    for (const comp of CORE_COMPETENCIES) {
      expect(comp.indicators[1]).toBeTruthy();
      expect(comp.indicators[2]).toBeTruthy();
      expect(comp.indicators[3]).toBeTruthy();
      expect(comp.indicators[4]).toBeTruthy();
    }
  });

  it('defines 6 vertical roles each with 6 competencies and core targets', () => {
    expect(VERTICAL_ROLES).toHaveLength(6);
    for (const role of VERTICAL_ROLES) {
      expect(role.verticalCompetencies).toHaveLength(6);
      for (const core of CORE_COMPETENCIES) {
        expect(role.coreTargets[core.slug]).toBeGreaterThanOrEqual(0);
        expect(role.coreTargets[core.slug]).toBeLessThanOrEqual(4);
      }
      for (const vc of role.verticalCompetencies) {
        expect(vc.indicators[1]).toBeTruthy();
        expect(vc.indicators[2]).toBeTruthy();
        expect(vc.indicators[3]).toBeTruthy();
        expect(vc.indicators[4]).toBeTruthy();
      }
    }
  });

  it('contains no em dashes in seed data or notices', () => {
    const serialised = JSON.stringify({
      CORE_COMPETENCIES,
      VERTICAL_ROLES,
      NON_PUNITIVE_NOTICE,
      PROFICIENCY_LEVELS
    });
    expect(serialised.includes('\u2014')).toBe(false);
  });
});
