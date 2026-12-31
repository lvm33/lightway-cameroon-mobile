import type { Position } from '../types';

const FACTEUR = 1e6;

/** Décode une polyline à 6 décimales (géométrie de POST /itineraires). */
export function decoderPolyline6(texte: string): Position[] {
  const points: Position[] = [];
  let index = 0;
  let lat = 0;
  let lon = 0;
  const lire = () => {
    let resultat = 0;
    let decalage = 0;
    let octet: number;
    do {
      octet = texte.charCodeAt(index++) - 63;
      if (Number.isNaN(octet)) throw new Error('Polyline tronquée');
      resultat |= (octet & 0x1f) << decalage;
      decalage += 5;
    } while (octet >= 0x20);
    return resultat & 1 ? ~(resultat >> 1) : resultat >> 1;
  };
  while (index < texte.length) {
    lat += lire();
    lon += lire();
    points.push({ lat: lat / FACTEUR, lon: lon / FACTEUR });
  }
  return points;
}
