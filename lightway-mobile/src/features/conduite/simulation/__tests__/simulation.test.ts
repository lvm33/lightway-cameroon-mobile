import { distanceM } from '../../domaine/geo';
import type { Itineraire, PositionVehicule } from '../../domaine/types';
import type { DemandeItineraire } from '../../ports';
import type { EtatConduite } from '../../vue-modeles/moteur-conduite';
import { MoteurConduite } from '../../vue-modeles/moteur-conduite';
import { lireGpx } from '../gpx';
import { dependancesSimulees, DESTINATION_SIMULEE, type IdScenario } from '../scenarios';
import { SimulateurGps } from '../simulateur-gps';
import gpx from '../donnees/yaounde-douala.gpx';

// Certains scénarios rejouent deux minutes de route : la durée par défaut est trop courte en CI.
jest.setTimeout(30_000);

beforeEach(() => jest.useFakeTimers({ now: Date.UTC(2027, 0, 4, 8) }));
afterEach(() => jest.useRealTimers());

const trajet = lireGpx(gpx);

/** Lance un scénario et relève l'état à chaque seconde. */
async function jouer(id: IdScenario, dureeS: number, changer: Partial<ReturnType<typeof dependancesSimulees>> = {}) {
  const dites: string[] = [];
  const annonceur = {
    annoncer: async (texte: string) => void dites.push(texte),
    arreter: () => {},
  };
  const moteur = new MoteurConduite({ ...dependancesSimulees(id, 1), annonceur, ...changer });
  void moteur.demarrer();
  if (id !== 'libre') moteur.naviguerVers(DESTINATION_SIMULEE);
  const etats: EtatConduite[] = [];
  for (let s = 0; s < dureeS; s++) {
    await jest.advanceTimersByTimeAsync(1000);
    etats.push(moteur.lireEtat());
  }
  return { moteur, etats, dites };
}

describe('SimulateurGps (US-COND-01)', () => {
  it('rejoue le GPX Yaoundé – Douala avec vitesse, cap, précision et horodatage', async () => {
    expect(distanceM(trajet[0], { lat: 3.8664, lon: 11.5175 })).toBeLessThan(20);
    const recues: PositionVehicule[] = [];
    const simulateur = new SimulateurGps(trajet);
    await simulateur.demarrer((p) => recues.push(p), jest.fn());
    await jest.advanceTimersByTimeAsync(60_000);
    simulateur.arreter();
    expect(recues).toHaveLength(61);
    for (const [i, p] of recues.entries()) {
      expect(p.vitesseMs).toBeGreaterThan(1);
      expect(p.cap).toBeGreaterThanOrEqual(0);
      expect(p.precisionM).toBe(5);
      expect(p.horodatage - recues[0].horodatage).toBe(i * 1000);
    }
  });

  it('accélère le trajet et l’horloge ensemble', async () => {
    const recues: PositionVehicule[] = [];
    const simulateur = new SimulateurGps(trajet, { acceleration: 20 });
    const debut = simulateur.maintenant();
    await simulateur.demarrer((p) => recues.push(p), jest.fn());
    await jest.advanceTimersByTimeAsync(10_000);
    expect(simulateur.maintenant() - debut).toBe(200_000);
    expect(recues[recues.length - 1].horodatage - debut).toBe(200_000);
  });

  it('injecte une perte de signal et une précision dégradée', () => {
    const simulateur = new SimulateurGps(trajet, {
      incidents: [
        { type: 'SIGNAL_PERDU', deS: 10, aS: 20 },
        { type: 'PRECISION_DEGRADEE', deS: 30, aS: 40, precisionM: 60 },
      ],
    });
    expect(simulateur.positionA(9)).not.toBeNull();
    expect(simulateur.positionA(10)).toBeNull();
    expect(simulateur.positionA(20)).not.toBeNull();
    expect(simulateur.positionA(32)?.precisionM).toBe(60);
    const exacte = new SimulateurGps(trajet).positionA(32)!;
    expect(distanceM(simulateur.positionA(32)!, exacte)).toBeGreaterThan(5);
  });

  it('s’arrête à la fin du trajet', () => {
    expect(new SimulateurGps(trajet, { departS: 1e6 }).positionA(1)?.vitesseMs).toBe(0);
  });

  it('refuse un GPX sans points horodatés', () => {
    expect(() => lireGpx('<gpx><trkpt lat="1" lon="2"></trkpt></gpx>')).toThrow();
  });
});

describe('session de conduite sur les scénarios simulés', () => {
  it('US-17, 18, 20 : la navigation démarre, guide et annonce les manœuvres', async () => {
    const { etats, dites } = await jouer('navigation', 120);
    const dernier = etats[etats.length - 1];
    expect(etats[1].session).toBe('NAVIGATION');
    expect(dernier.guidage?.distanceRestanteM).toBeLessThan(etats[1].guidage!.distanceRestanteM);
    expect(dernier.aVenir[0].point.categorie).toBe('CONTROLE');
    expect(dernier.guidage?.limiteKmh).toBe(50);
    expect(dites).toContain('Au rond-point, 3e sortie.');
    expect(etats.every((e) => e.recalcul === 'AUCUN')).toBe(true);
  });

  it('US-19 : recalcule hors parcours et garde l’ancien itinéraire jusqu’à la réponse', async () => {
    const { etats, dites } = await jouer('hors-parcours', 120);
    const debut = etats.findIndex((e) => e.recalcul === 'EN_COURS');
    const fin = etats.findIndex((e) => e.recalcul === 'TERMINE');
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    expect(etats[debut].itineraire).toBe(etats[0].itineraire);
    expect(etats[debut].ancienItineraire).toBe(etats[0].itineraire);
    expect(etats[debut].parcouru.length).toBeGreaterThan(2);
    expect(etats[fin].itineraire).not.toBe(etats[0].itineraire);
    expect(etats[etats.length - 1]).toMatchObject({ recalcul: 'AUCUN', ancienItineraire: null });
    expect(dites.filter((d) => d === 'Nouvel itinéraire.')).toHaveLength(1);
  });

  it('US-19 : sans réseau, garde l’ancien itinéraire et réessaie après 10 s', async () => {
    const deps = dependancesSimulees('hors-parcours', 1);
    const calculer = jest
      .fn<Promise<Itineraire>, [DemandeItineraire]>()
      .mockRejectedValue(new Error('réseau'))
      .mockImplementationOnce((demande) => deps.itineraires.calculer(demande));
    const { etats } = await jouer('hors-parcours', 60, { ...deps, itineraires: { calculer } });
    const echec = etats.findIndex((e) => e.recalcul === 'ECHEC');
    expect(etats[echec].itineraire).toBe(etats[0].itineraire);
    expect(calculer.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(calculer.mock.calls.length).toBeLessThanOrEqual(6);
    // Le recalcul part de la position du véhicule, avec son cap.
    expect(calculer.mock.calls[1][0].cap).toBeGreaterThanOrEqual(0);
  });

  it('US-22 : signale la perte du GPS avec son âge, puis reprend seul', async () => {
    const { etats } = await jouer('gps-perdu', 60);
    const perdus = etats.filter((e) => e.signalPerdu);
    expect(etats.findIndex((e) => e.signalPerdu)).toBeGreaterThanOrEqual(18);
    expect(perdus[perdus.length - 1].agePositionMs).toBeGreaterThan(28_000);
    expect(perdus[0].vitesseKmh).toBeNull();
    expect(perdus[0].guidage).not.toBeNull();
    const dernier = etats[etats.length - 1];
    expect(dernier).toMatchObject({ signalPerdu: false, session: 'NAVIGATION', recalcul: 'AUCUN' });
    expect(dernier.guidage!.distanceRestanteM).toBeLessThan(perdus[0].guidage!.distanceRestanteM);
  });

  it('US-06 : une précision dégradée ne provoque pas de recalcul', async () => {
    const { etats } = await jouer('precision', 70);
    expect(etats.every((e) => e.recalcul === 'AUCUN')).toBe(true);
  });

  it('US-06, 20 : en conduite libre, recale sur la route lue dans la carte', async () => {
    const deps = dependancesSimulees('libre', 1);
    const moteur = new MoteurConduite({
      ...deps,
      annonceur: { annoncer: async () => {}, arreter: () => {} },
    });
    moteur.definirLecteurEnvirons(async (p) => ({
      routes: [{ nom: 'N3', points: trajet.filter((t) => distanceM(t, p) < 3000) }],
      lieu: 'Édéa',
    }));
    await moteur.demarrer();
    await jest.advanceTimersByTimeAsync(5000);
    expect(moteur.lireEtat()).toMatchObject({ session: 'LIBRE', nomRoute: 'N3', lieu: 'Édéa' });
    expect(moteur.lireEtat().aVenir[0].point.categorie).toBe('CONTROLE');
    moteur.arreter();
  });

  it('termine la session à l’arrivée', async () => {
    const { etats, dites, moteur } = await jouer('arrivee', 90);
    expect(etats[etats.length - 1].session).toBe('ARRIVEE');
    expect(dites).toContain('Vous êtes arrivé à destination.');
    moteur.quitterNavigation();
    expect(moteur.lireEtat().session).toBe('LIBRE');
  });

  it('quitte la navigation pendant un calcul sans que la réponse la relance', async () => {
    const { moteur } = await jouer('navigation', 3);
    moteur.quitterNavigation();
    await jest.advanceTimersByTimeAsync(5000);
    expect(moteur.lireEtat()).toMatchObject({ session: 'LIBRE', itineraire: null, guidage: null });
  });
});
