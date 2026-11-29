import { describe, it, expect } from 'vitest';
import { CORE_COMPETENCIES, VERTICAL_ROLES } from '../db/seedData.js';
import { DOMAIN_ROLES } from '../db/seedDomainRoles.js';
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

  it('defines 6 D&T vertical roles and 6 Business Domain roles with behavioural indicators', () => {
    expect(VERTICAL_ROLES).toHaveLength(6);
    expect(DOMAIN_ROLES).toHaveLength(6);
    for (const role of [...VERTICAL_ROLES, ...DOMAIN_ROLES]) {
      expect(role.verticalCompetencies.length).toBeGreaterThanOrEqual(5);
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
      DOMAIN_ROLES,
      NON_PUNITIVE_NOTICE,
      PROFICIENCY_LEVELS
    });
    expect(serialised.includes('\u2014')).toBe(false);
  });
});
