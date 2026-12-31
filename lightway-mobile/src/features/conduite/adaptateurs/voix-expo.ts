import * as Speech from 'expo-speech';

import type { Annonceur } from '../ports';

/** Certains moteurs vocaux ne signalent pas la fin d'une phrase : la file ne doit pas rester bloquée. */
const dureeMaxMs = (texte: string) => 4_000 + texte.length * 120;

/** Synthèse vocale du téléphone, en français. */
export class VoixExpo implements Annonceur {
  annoncer(texte: string): Promise<void> {
    return new Promise((resolve) => {
      const minuterie = setTimeout(resolve, dureeMaxMs(texte));
      const fin = () => {
        clearTimeout(minuterie);
        resolve();
      };
      Speech.speak(texte, { language: 'fr-FR', onDone: fin, onStopped: fin, onError: fin });
    });
  }

  arreter(): void {
    void Speech.stop();
  }
}
