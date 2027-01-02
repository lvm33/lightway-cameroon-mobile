import { shouldLockSearch, SPEED_LOCK_THRESHOLD_KMH } from '../speedLock';

describe('driving input lock threshold', () => {
  it('locks text entry only above 10 km/h', () => {
    expect(SPEED_LOCK_THRESHOLD_KMH).toBe(10);
    expect(shouldLockSearch(null)).toBe(false);
    expect(shouldLockSearch(10)).toBe(false);
    expect(shouldLockSearch(10.1)).toBe(true);
  });
});