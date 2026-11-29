import { describe, it, expect } from 'vitest';
import { applySmallGroupSuppression, SMALL_GROUP_THRESHOLD } from '../routes/dashboards.js';

describe('Phase 5 Small-Group Suppression (n < 5)', () => {
  it('suppresses metrics when headcount is below 5', () => {
    expect(SMALL_GROUP_THRESHOLD).toBe(5);
    expect(applySmallGroupSuppression(0, { avgGap: 1.2 })).toEqual({
      headcount: 0,
      suppressed: true,
      metrics: null
    });
    expect(applySmallGroupSuppression(4, { avgGap: 1.2 })).toEqual({
      headcount: 4,
      suppressed: true,
      metrics: null
    });
  });

  it('reveals metrics when headcount is 5 or more', () => {
    expect(applySmallGroupSuppression(5, { avgGap: 1.2 })).toEqual({
      headcount: 5,
      suppressed: false,
      metrics: { avgGap: 1.2 }
    });
  });
});
