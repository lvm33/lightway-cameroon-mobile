import type { Annonceur } from '../../ports';
import { FileAnnonces, PRIORITE } from '../guidage/file-annonces';
import { GuideNavigation } from '../guidage/guide-navigation';
import type { Etape, Itineraire, PositionVehicule } from '../types';

const M = 1 / 111_195;
const etape = (type: Etape['type'], instruction: string, debutM: number, distanceM: number): Etape => ({
  type,
  instruction,
  distanceM,
  position: { lat: 0, lon: debutM * M },
});

/** 5 km plein est, à droite au km 3, arrivée au km 5. */
const ITINERAIRE: Itineraire = {
  points: Array.from({ length: 51 }, (_, i) => ({ lat: 0, lon: i * 100 * M })),
  distanceM: 5000,
  dureeS: 300,
  etapes: [
    etape('DEPART', "Suivez l'itinéraire", 0, 3000),
    etape('TOURNER', 'Tournez à droite', 3000, 2000),
    etape('ARRIVEE', 'Vous arrivez à destination', 5000, 0),
  ],
  limites: [{ debutM: 0, finM: 2000, vitesseKmh: 80 }],
};

const a = (m: number, kmh = 80, nordM = 0, precisionM = 5): PositionVehicule => ({
  lat: nordM * M,
  lon: m * M,
  vitesseMs: kmh / 3.6,
  cap: 90,
  precisionM,
  horodatage: 0,
});

describe('GuideNavigation', () => {
  it('donne la manœuvre, le temps restant, la progression et la limitation', () => {
    const etat = new GuideNavigation(ITINERAIRE).mettreAJour(a(1000));
    expect(etat.etape.instruction).toBe('Tournez à droite');
    expect(etat.etapeSuivante?.type).toBe('ARRIVEE');
    expect(etat.distanceManoeuvreM).toBeCloseTo(2000, 0);
    expect(etat.distanceRestanteM).toBeCloseTo(4000, 0);
    expect(etat.dureeRestanteS).toBeCloseTo(240, 0);
    expect(etat.progression).toBeCloseTo(0.2, 3);
    expect(etat.limiteKmh).toBe(80);
  });

  const annonces = (kmh: number, pasM = 10) => {
    const guide = new GuideNavigation(ITINERAIRE);
    const dites: string[] = [];
    for (let m = 1500; m < 3000; m += pasM) {
      const { annonce } = guide.mettreAJour(a(m, kmh));
      if (annonce) dites.push(annonce);
    }
    return dites;
  };

  it('annonce chaque palier une fois, avant l’intersection', () => {
    expect(annonces(90)).toEqual([
      'Dans 1 kilomètre, tournez à droite.',
      'Dans 500 mètres, tournez à droite.',
      'Dans 200 mètres, tournez à droite.',
      'Tournez à droite.',
    ]);
  });

  it('n’annonce pas 1 km à l’avance au-dessous de 70 km/h', () => {
    expect(annonces(50)[0]).toBe('Dans 500 mètres, tournez à droite.');
  });

  it('ne rattrape pas les paliers sautés, avec un GPS lent', () => {
    expect(annonces(90, 400)).toEqual([
      'Dans 700 mètres, tournez à droite.',
      'Dans 300 mètres, tournez à droite.',
    ]);
  });

  it('saute un palier trop proche de l’annonce précédente', () => {
    const guide = new GuideNavigation(ITINERAIRE);
    expect(guide.mettreAJour(a(2750)).annonce).toBe('Dans 250 mètres, tournez à droite.');
    expect(guide.mettreAJour(a(2800)).annonce).toBeNull();
    expect(guide.mettreAJour(a(2930)).annonce).toBe('Tournez à droite.');
    expect(guide.mettreAJour(a(2960)).annonce).toBeNull();
  });

  it('demande un recalcul à la troisième position hors parcours, pas sur un écart isolé', () => {
    const guide = new GuideNavigation(ITINERAIRE);
    guide.mettreAJour(a(1000));
    expect(guide.mettreAJour(a(1020, 60, 60)).recalculRequis).toBe(false);
    expect(guide.mettreAJour(a(1040, 60, 5)).recalculRequis).toBe(false);
    const suite = [60, 80, 100].map((nord) => guide.mettreAJour(a(1060, 60, nord)));
    expect(suite.map((e) => e.recalculRequis)).toEqual([false, false, true]);
    expect(suite[2]).toMatchObject({ surParcours: false, annonce: null });
  });

  it('tient compte de la précision et de l’arrêt avant de conclure à une sortie', () => {
    const guide = new GuideNavigation(ITINERAIRE);
    for (let i = 0; i < 5; i++) {
      expect(guide.mettreAJour(a(1000, 60, 60, 40)).recalculRequis).toBe(false);
      expect(guide.mettreAJour(a(1000, 5, 60)).recalculRequis).toBe(false);
    }
  });

  it('reprend plus loin après une longue perte du signal', () => {
    const guide = new GuideNavigation(ITINERAIRE);
    guide.mettreAJour(a(500));
    const etat = guide.mettreAJour(a(4500));
    expect(etat.surParcours).toBe(true);
    expect(etat.distanceRestanteM).toBeCloseTo(500, 0);
  });

  it('détecte l’arrivée à moins de 30 m', () => {
    const guide = new GuideNavigation(ITINERAIRE);
    expect(guide.mettreAJour(a(4950)).arrive).toBe(false);
    expect(guide.mettreAJour(a(4975))).toMatchObject({ arrive: true, annonce: null });
  });

  it('refuse un itinéraire sans étape', () => {
    expect(() => new GuideNavigation({ ...ITINERAIRE, etapes: [] })).toThrow();
  });
});

describe('FileAnnonces', () => {
  class FauxAnnonceur implements Annonceur {
    dites: string[] = [];
    enCours = 0;
    maximum = 0;
    fins: (() => void)[] = [];
    arreter = jest.fn();
    annoncer(texte: string) {
      this.dites.push(texte);
      this.maximum = Math.max(this.maximum, ++this.enCours);
      return new Promise<void>((resolve) =>
        this.fins.push(() => {
          this.enCours--;
          resolve();
        }),
      );
    }
    async finir() {
      this.fins.shift()?.();
      await new Promise((r) => setImmediate(r));
    }
  }
  const M1 = { texte: 'manœuvre 1', priorite: PRIORITE.MANOEUVRE };
  const M2 = { texte: 'manœuvre 2', priorite: PRIORITE.MANOEUVRE };
  const ALERTE = { texte: 'alerte', priorite: PRIORITE.ALERTE };

  it('ne superpose jamais deux annonces et fait passer l’alerte devant', async () => {
    const voix = new FauxAnnonceur();
    const file = new FileAnnonces(voix);
    file.ajouter(M1);
    file.ajouter(M2);
    file.ajouter(ALERTE);
    expect(voix.dites).toEqual(['manœuvre 1']);
    await voix.finir();
    await voix.finir();
    await voix.finir();
    expect(voix.dites).toEqual(['manœuvre 1', 'alerte', 'manœuvre 2']);
    expect(voix.maximum).toBe(1);
  });

  it('abandonne une annonce devenue inutile pendant l’attente', async () => {
    const voix = new FauxAnnonceur();
    const file = new FileAnnonces(voix);
    let valable = true;
    file.ajouter(ALERTE);
    file.ajouter({ ...M1, estValable: () => valable });
    file.ajouter(M2);
    valable = false;
    await voix.finir();
    expect(voix.dites).toEqual(['alerte', 'manœuvre 2']);
  });

  it('se tait quand la voix est coupée, puis reprend', async () => {
    const voix = new FauxAnnonceur();
    const file = new FileAnnonces(voix);
    file.ajouter(M1);
    file.ajouter(M2);
    file.couper(true);
    expect(voix.arreter).toHaveBeenCalled();
    await voix.finir();
    file.ajouter(ALERTE);
    expect(voix.dites).toEqual(['manœuvre 1']);
    file.couper(false);
    file.ajouter(M2);
    expect(voix.dites).toEqual(['manœuvre 1', 'manœuvre 2']);
  });

  it('continue après une panne de la synthèse vocale', async () => {
    const annoncer = jest.fn().mockRejectedValueOnce(new Error('panne')).mockResolvedValue(undefined);
    const file = new FileAnnonces({ annoncer, arreter: jest.fn() });
    file.ajouter(M1);
    file.ajouter(M2);
    await new Promise((r) => setImmediate(r));
    expect(annoncer).toHaveBeenCalledTimes(2);
  });
});
