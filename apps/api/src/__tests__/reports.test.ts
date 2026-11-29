import { describe, it, expect } from 'vitest';
import { computeDivergenceFlag } from '../routes/reports.js';

describe('Phase 4 Individual Report & Divergence Rules', () => {
  it('flags divergence when any two signals differ by 2 or more levels', () => {
    expect(computeDivergenceFlag(1, 3, 2)).toBe(true);
    expect(computeDivergenceFlag(3, 1, null)).toBe(true);
    expect(computeDivergenceFlag(2, 2, 0)).toBe(true);
    expect(computeDivergenceFlag(2, 3, 2)).toBe(false);
    expect(computeDivergenceFlag(2, null, null)).toBe(false);
  });
});
