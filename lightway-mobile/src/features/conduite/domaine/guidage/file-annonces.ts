import type { Annonceur } from '../../ports';

/** Priorité d'une annonce : une alerte de danger passe avant une manœuvre, puis une information. */
export const PRIORITE = { INFORMATION: 0, MANOEUVRE: 1, ALERTE: 2 } as const;

export interface Annonce {
  texte: string;
  priorite: number;
  /** Vérifiée juste avant de parler : une annonce en retard est abandonnée (A4). */
  estValable?: () => boolean;
}

/**
 * File unique de la voix : une seule annonce à la fois, jamais de chevauchement entre une manœuvre et
 * une alerte. Le moteur d'alerte y dépose ses messages avec PRIORITE.ALERTE.
 */
export class FileAnnonces {
  private attente: Annonce[] = [];
  private occupee = false;
  private muette = false;
  /** Change quand la file est vidée : la fin d'une annonce coupée ne relance rien. */
  private generation = 0;

  constructor(private readonly annonceur: Annonceur) {}

  ajouter(annonce: Annonce): void {
    if (this.muette) return;
    this.attente.push(annonce);
    // Tri stable : à priorité égale, l'ordre d'arrivée est conservé.
    this.attente.sort((a, b) => b.priorite - a.priorite);
    void this.suivante();
  }

  couper(muette: boolean): void {
    this.muette = muette;
    if (muette) this.vider();
  }

  vider(): void {
    this.attente = [];
    this.occupee = false;
    this.generation++;
    this.annonceur.arreter();
  }

  private async suivante(): Promise<void> {
    if (this.occupee) return;
    let annonce = this.attente.shift();
    while (annonce && annonce.estValable?.() === false) annonce = this.attente.shift();
    if (!annonce) return;
    this.occupee = true;
    const generation = this.generation;
    try {
      await this.annonceur.annoncer(annonce.texte);
    } catch {
      // Voix indisponible : le guidage visuel continue.
    }
    if (generation !== this.generation) return;
    this.occupee = false;
    void this.suivante();
  }
}
