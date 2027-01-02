import { calculateRoute, searchNearby, searchPlaces, type Place } from '../conduiteApi';

const place: Place = { id: 'N:1', name: 'Douala', address: 'Douala, Littoral, Cameroun', latitude: 4.05, longitude: 9.7 };
const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; jest.clearAllMocks(); });

describe('conduiteApi', () => {
  it('searches places from three characters and biases by the chosen origin', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [place] }) as typeof fetch;
    await expect(searchPlaces('  Douala  ', place)).resolves.toEqual([place]);
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/v1/lieux/recherche?q=Douala&lat=4.05&lon=9.7'), expect.any(Object));
  });
  it('does not send short queries', async () => {
    global.fetch = jest.fn() as typeof fetch;
    expect(() => searchPlaces('ya')).toThrow('au moins 3 caractères');
    expect(global.fetch).not.toHaveBeenCalled();
  });
  it('requests nearby places using an explicit category and point', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [place] }) as typeof fetch;
    await expect(searchNearby('fuel', place)).resolves.toEqual([place]);
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/v1/lieux/proches?categorie=fuel'), expect.any(Object));
  });
  it('calculates at most three route variants from selected coordinates', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ alternatives: [{ id: '0', distanceMeters: 12_400, durationSeconds: 1_800, steps: [] }] }) }) as typeof fetch;
    const destination = { ...place, id: 'N:2', name: 'Yaoundé', latitude: 3.87, longitude: 11.52 };
    await expect(calculateRoute(place, destination)).resolves.toEqual({ alternatives: [{ id: '0', distanceMeters: 12_400, durationSeconds: 1_800, steps: [] }] });
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('departLat=4.05&departLon=9.7&arriveeLat=3.87&arriveeLon=11.52'), expect.any(Object));
  });
  it('shows a useful service error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as typeof fetch;
    await expect(searchPlaces('Douala')).rejects.toThrow('injoignable');
  });
});