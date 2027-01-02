import { removeSavedPlace, renameSavedPlace, upsertSavedPlace, type SavedPlace } from '../favorites';

const place: SavedPlace = {
  id: '42', name: 'Maison', address: 'Douala, Cameroun', latitude: 4.05, longitude: 9.7,
};

describe('saved places', () => {
  it('adds a named place and replaces duplicate identifiers', () => {
    const saved = upsertSavedPlace([], place, 'Maison');
    expect(saved).toEqual([place]);
    expect(upsertSavedPlace(saved, { ...place, address: 'Nouvelle adresse' }, 'Bureau')).toEqual([
      { ...place, address: 'Nouvelle adresse', name: 'Bureau' },
    ]);
  });

  it('renames only the matching favorite and ignores an empty label', () => {
    expect(renameSavedPlace([place], '42', '  Bureau  ')[0].name).toBe('Bureau');
    expect(renameSavedPlace([place], '42', '   ')).toEqual([place]);
  });

  it('removes a favorite by identifier', () => {
    expect(removeSavedPlace([place], '42')).toEqual([]);
  });
});