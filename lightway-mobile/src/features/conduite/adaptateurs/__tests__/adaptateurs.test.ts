import * as Location from 'expo-location';
import * as Speech from 'expo-speech';

import { fetchMock, json, sentRequest } from '../../../../../test/http';
import type { PositionVehicule } from '../../domaine/types';
import { ApiItinerairesHttp } from '../api-itineraires';
import { GpsExpo } from '../gps-expo';
import { VoixExpo } from '../voix-expo';

jest.mock('expo-location', () => ({
  Accuracy: { BestForNavigation: 6 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(async () => {}) }));

const YAOUNDE = { lat: 3.8667, lon: 11.5174 };
const DOUALA = { lat: 4.0511, lon: 9.7043 };

describe('ApiItinerairesHttp', () => {
  beforeEach(() => fetchMock.mockReset());

  it('demande un itinéraire sans jeton et décode sa géométrie', async () => {
    fetchMock.mockResolvedValue(
      json(200, {
        id: 'x',
        itineraires: [
          {
            variante: 0,
            polyline6: '_izlhA~rlgdF_{geC~ywl@',
            distanceM: 10,
            dureeS: 5,
            etapes: [],
            peages: 0,
            limites: [],
          },
        ],
      }),
    );
    const itineraire = await new ApiItinerairesHttp().calculer({
      origine: { ...YAOUNDE, vitesseMs: 12 } as typeof YAOUNDE,
      destination: DOUALA,
      cap: 359.7,
    });
    expect(itineraire.points).toHaveLength(2);
    const requete = sentRequest();
    expect(new URL(requete.url).pathname).toBe('/api/v1/conduite/itineraires');
    expect(requete.headers.has('Authorization')).toBe(false);
    expect(await requete.json()).toEqual({
      origine: YAOUNDE,
      destination: DOUALA,
      cap: 0,
      alternatives: false,
    });
  });

  it('échoue si le serveur ne trouve pas d’itinéraire', async () => {
    fetchMock.mockResolvedValue(json(422, { code: 'AUCUN_ITINERAIRE' }));
    await expect(
      new ApiItinerairesHttp().calculer({ origine: YAOUNDE, destination: DOUALA }),
    ).rejects.toThrow();
  });
});

describe('GpsExpo', () => {
  const autoriser = (granted: boolean, actif = true) => {
    jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({ granted } as never);
    jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(actif);
  };
  beforeEach(() => jest.clearAllMocks());

  it('signale un refus ou une localisation désactivée sans lancer le GPS', async () => {
    const surEtat = jest.fn();
    autoriser(false);
    await new GpsExpo().demarrer(jest.fn(), surEtat);
    autoriser(true, false);
    await new GpsExpo().demarrer(jest.fn(), surEtat);
    expect(surEtat.mock.calls).toEqual([['REFUSEE'], ['DESACTIVEE']]);
    expect(Location.watchPositionAsync).not.toHaveBeenCalled();
  });

  it('traduit les relevés, dont les valeurs inconnues d’iOS', async () => {
    autoriser(true);
    const remove = jest.fn();
    jest.mocked(Location.watchPositionAsync).mockResolvedValue({ remove });
    const recues: PositionVehicule[] = [];
    const gps = new GpsExpo();
    await gps.demarrer((p) => recues.push(p), jest.fn());
    const surReleve = jest.mocked(Location.watchPositionAsync).mock.calls[0][1];
    const coords = { latitude: 4, longitude: 9, altitude: 0, altitudeAccuracy: 0 };
    surReleve({ timestamp: 7, coords: { ...coords, speed: -1, heading: -1, accuracy: null } });
    surReleve({ timestamp: 8, coords: { ...coords, speed: 0, heading: 12, accuracy: 6 } });
    expect(recues).toEqual([
      { lat: 4, lon: 9, vitesseMs: null, cap: null, precisionM: 50, horodatage: 7 },
      { lat: 4, lon: 9, vitesseMs: 0, cap: 12, precisionM: 6, horodatage: 8 },
    ]);
    gps.arreter();
    expect(remove).toHaveBeenCalled();
  });

  it('n’écoute pas le GPS si l’écran est quitté pendant la demande d’autorisation', async () => {
    autoriser(true);
    const gps = new GpsExpo();
    const demarrage = gps.demarrer(jest.fn(), jest.fn());
    gps.arreter();
    await demarrage;
    expect(Location.watchPositionAsync).not.toHaveBeenCalled();
  });
});

describe('VoixExpo', () => {
  it('parle français et attend la fin de la phrase', async () => {
    const fin = jest.fn();
    const annonce = new VoixExpo().annoncer('Tournez à droite.').then(fin);
    const [texte, options] = jest.mocked(Speech.speak).mock.calls[0];
    expect([texte, options?.language]).toEqual(['Tournez à droite.', 'fr-FR']);
    await Promise.resolve();
    expect(fin).not.toHaveBeenCalled();
    void (options?.onDone as () => void)();
    await annonce;
    expect(fin).toHaveBeenCalled();
  });

  it('ne reste pas bloquée si le moteur vocal ne répond pas', async () => {
    jest.useFakeTimers();
    const annonce = new VoixExpo().annoncer('Tournez à droite.');
    await jest.advanceTimersByTimeAsync(10_000);
    await expect(annonce).resolves.toBeUndefined();
    jest.useRealTimers();
  });
});
