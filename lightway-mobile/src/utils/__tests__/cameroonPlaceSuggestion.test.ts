import { suggestCameroonCity } from '../cameroonPlaceSuggestion';

describe('suggestCameroonCity', () => {
  it('suggests a close spelling from Cameroon cities', () => {
    expect(suggestCameroonCity('Doual')).toBe('Douala');
    expect(suggestCameroonCity('yaoundee')).toBe('Yaounde');
  });
  it('does not invent a suggestion for unrelated text', () => {
    expect(suggestCameroonCity('zzzzzz')).toBeNull();
  });
});