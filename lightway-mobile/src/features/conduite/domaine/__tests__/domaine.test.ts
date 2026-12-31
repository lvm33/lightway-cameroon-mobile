import { distanceM, ecartCap } from '../geo';
import { FiltrePosition } from '../filtre-position';
import {
  direDistance,
  formaterAge,
  formaterDuree,
  formaterHeure,
  texteDistance,
} from '../formatage';
import { decoderPolyline6 } from '../guidage/polyline6';
import { Trace } from '../guidage/trace';
import { aVenirSurItineraire, pointsDevant, pointsSurItineraire } from '../prochain-point';
import { recalerSurRoutes } from '../recaleur-route';
import type { PointRoutier, PositionVehicule } from '../types';

/** Un centième de degré de latitude ≈ 1 112 m. */
const M = 1 / 111_195;
const est = (m: number, nord = 0) => ({ lat: nord * M, lon: m * M });

const releve = (m: number, s: number, extra: Partial<PositionVehicule> = {}): PositionVehicule => ({
  ...est(m),
  vitesseMs: 20,
  cap: 90,
  precisionM: 5,
  horodatage: s * 1000,
  ...extra,
});

describe('géométrie', () => {
  it('mesure une distance et un écart de cap', () => {
    expect(distanceM({ lat: 3.8667, lon: 11.5167 }, { lat: 4.0511, lon: 9.7679 })).toBeCloseTo(
      195_100,
      -3,
    );
    expect(ecartCap(350, 10)).toBe(20);
    expect(ecartCap(90, 270)).toBe(180);
  });

  it('décode une polyline à 6 décimales et refuse une polyline tronquée', () => {
    expect(decoderPolyline6('_izlhA~rlgdF_{geC~ywl@_kwzCn`{nI')).toEqual([
      { lat: 38.5, lon: -120.2 },
      { lat: 40.7, lon: -120.95 },
      { lat: 43.252, lon: -126.453 },
    ]);
    expect(() => decoderPolyline6('_izlh')).toThrow('Polyline tronquée');
  });

  it('projette sur le tracé, dans la plage demandée', () => {
    // Aller vers l'est puis retour 20 m plus au nord : deux tronçons parallèles.
    const trace = new Trace([est(0), est(1000), est(1000, 20), est(0, 20)]);
    const p = est(500, 11);
    expect(trace.projeter(p).abscisseM).toBeCloseTo(1520, 0);
    expect(trace.projeter(p, 0, 900)).toMatchObject({ cap: expect.closeTo(90, 1) });
    expect(trace.projeter(p, 0, 900).abscisseM).toBeCloseTo(500, 0);
    expect(trace.a(250).position.lon).toBeCloseTo(250 * M, 7);
    expect(() => new Trace([est(0)])).toThrow();
  });
});

describe('FiltrePosition', () => {
  it('écarte les positions périmées, en double ou physiquement impossibles', () => {
    const filtre = new FiltrePosition();
    expect(filtre.filtrer(releve(0, 0), 6000)).toBeNull();
    expect(filtre.filtrer(releve(0, 0), 0)).not.toBeNull();
    expect(filtre.filtrer(releve(20, 0), 0)).toBeNull();
    expect(filtre.filtrer(releve(500, 1), 1000)).toBeNull();
    // Après une longue perte de signal, la même distance redevient plausible.
    expect(filtre.filtrer(releve(500, 20), 20_000)).not.toBeNull();
  });

  it('garde le dernier cap fiable pendant 30 s à l’arrêt', () => {
    const filtre = new FiltrePosition();
    expect(filtre.capCourant(0)).toBeNull();
    filtre.filtrer(releve(0, 0, { cap: 42 }), 0);
    filtre.filtrer(releve(1, 1, { cap: 200, vitesseMs: 0.5 }), 1000);
    expect(filtre.capCourant(20_000)).toBe(42);
    expect(filtre.capCourant(31_000)).toBeNull();
  });
});

describe('recalerSurRoutes', () => {
  const principale = { points: [est(0), est(1000)], nom: 'N3' };
  const transversale = { points: [est(500, -500), est(500, 500)], nom: 'Rue 1' };

  it('préfère la route qui suit le cap à une rue transversale plus proche', () => {
    const recalee = recalerSurRoutes(est(501, 12), 88, 5, [transversale, principale]);
    expect(recalee?.nomRoute).toBe('N3');
    expect(recalee?.position.lat).toBeCloseTo(0, 7);
    expect(recalee?.cap).toBeCloseTo(90, 1);
  });

  it('oriente le cap dans le sens de marche, sauf sur une route à sens unique', () => {
    expect(recalerSurRoutes(est(100, 5), 270, 5, [principale])?.cap).toBeCloseTo(270, 1);
    expect(
      recalerSurRoutes(est(100, 5), 270, 5, [{ ...principale, sensUnique: true }]),
    ).toBeNull();
  });

  it('laisse la position brute loin de toute route', () => {
    expect(recalerSurRoutes(est(100, 45), 90, 5, [principale])).toBeNull();
    expect(recalerSurRoutes(est(100, 45), 90, 60, [principale])).not.toBeNull();
  });
});

describe('prochain point', () => {
  const point = (id: string, m: number, extra: Partial<PointRoutier> = {}): PointRoutier => ({
    id,
    categorie: 'PEAGE',
    ...est(m),
    cap: null,
    actif: true,
    ...extra,
  });
  const trace = new Trace([est(0), est(10_000)]);

  it('ne garde sur l’itinéraire que les points actifs, proches et de même sens (RG-COND-05)', () => {
    const points = [
      point('loin', 9000),
      point('ici', 3000, { cap: 80 }),
      point('oppose', 2000, { cap: 270 }),
      point('expire', 2500, { actif: false }),
      point('autre-route', 2600, { lat: 40 * M }),
    ];
    const tries = pointsSurItineraire(points, trace);
    expect(tries.map((t) => t.point.id)).toEqual(['ici', 'loin']);
    expect(aVenirSurItineraire(tries, 1000)[0].distanceM).toBeCloseTo(2000, 0);
  });

  it('retire un point dépassé de plus de 50 m et passe au suivant (RG-COND-06)', () => {
    const tries = pointsSurItineraire([point('a', 1000), point('b', 5000)], trace);
    expect(aVenirSurItineraire(tries, 1040)[0]).toMatchObject({ distanceM: 0 });
    expect(aVenirSurItineraire(tries, 1060)[0].point.id).toBe('b');
    expect(aVenirSurItineraire(tries, 5060)).toEqual([]);
  });

  it('en conduite libre, cherche devant le véhicule, même loin', () => {
    const points = [
      point('derriere', -500),
      point('oppose', 800, { cap: 270 }),
      point('b', 18_000),
      point('a', 4000, { cap: 90 }),
      point('trop-loin', 40_000),
    ];
    expect(pointsDevant(points, est(0), 90).map((p) => p.point.id)).toEqual(['a', 'b']);
    expect(pointsDevant(points, est(0), null)[0].point.id).toBe('derriere');
  });
});

describe('formatage', () => {
  it.each([
    [4, '0 m', '0 mètres'],
    [48, '50 m', '50 mètres'],
    [812, '800 m', '800 mètres'],
    [990, '1 km', '1 kilomètre'],
    [1000, '1 km', '1 kilomètre'],
    [2430, '2,4 km', '2,4 kilomètres'],
    [9960, '10 km', '10 kilomètres'],
    [186_200, '186 km', '186 kilomètres'],
  ])('%d m → %s', (m, texte, voix) => {
    expect(texteDistance(m)).toBe(texte);
    expect(direDistance(m)).toBe(voix);
  });

  it('formate durées, heures et âges', () => {
    expect([10, 59 * 60, 7800, 3600].map(formaterDuree)).toEqual([
      '1 min',
      '59 min',
      '2 h 10',
      '1 h 00',
    ]);
    expect(formaterHeure(new Date(2027, 0, 4, 9, 5).getTime())).toBe('9:05');
    expect([12_400, 185_000].map(formaterAge)).toEqual(['12 s', '3 min']);
  });
});
