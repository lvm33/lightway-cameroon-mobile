const virgule = (n: number) => n.toFixed(1).replace('.', ',').replace(',0', '');

/** Distance affichée : « 800 » « m », « 2,4 » « km », « 186 » « km ». */
export function formaterDistance(m: number): { valeur: string; unite: 'm' | 'km' } {
  if (m < 1000) {
    const pas = m >= 100 ? 50 : 10;
    const arrondi = Math.max(0, Math.round(m / pas) * pas);
    return arrondi >= 1000 ? { valeur: '1', unite: 'km' } : { valeur: String(arrondi), unite: 'm' };
  }
  const km = m / 1000;
  return { valeur: km < 9.95 ? virgule(km) : String(Math.round(km)), unite: 'km' };
}

export const texteDistance = (m: number) => {
  const { valeur, unite } = formaterDistance(m);
  return `${valeur} ${unite}`;
};

/** Distance dite par la voix : « 500 mètres », « 1 kilomètre », « 42 kilomètres ». */
export function direDistance(m: number): string {
  const { valeur, unite } = formaterDistance(m);
  if (unite === 'm') return `${valeur} mètres`;
  return `${valeur} kilomètre${Number(valeur.replace(',', '.')) >= 2 ? 's' : ''}`;
}

/** « 2 h 10 », « 45 min », « 1 min » au minimum. */
export function formaterDuree(s: number): string {
  const minutes = Math.max(1, Math.round(s / 60));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

/** « 14:20 », heure locale du téléphone. */
export function formaterHeure(ms: number): string {
  const d = new Date(ms);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Âge de la dernière position : « 12 s », « 3 min ». */
export const formaterAge = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min`;
};
