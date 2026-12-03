import { readFileSync } from 'fs';
import { join } from 'path';
import { ERROR_MESSAGES, errorMessage, isCodeErreur } from '../errorMessages';

// Codes lus directement dans le contrat, pour détecter un code ajouté sans message.
const contrat = readFileSync(join(__dirname, '../../../docs/api/identite.openapi.yaml'), 'utf8');
const bloc = contrat.split('CodeErreur:')[1].split('Probleme:')[0];
const codes = [...bloc.matchAll(/^\s+- ([A-Z_]+)\s*$/gm)].map((m) => m[1]);

type Cle = keyof typeof ERROR_MESSAGES.fr;

describe('messages d’erreur', () => {
  it('lit les 18 codes du contrat (service et passerelle)', () => {
    expect(codes).toHaveLength(18);
  });

  it.each(codes)('%s a un message en français et en anglais', (code) => {
    expect(isCodeErreur(code)).toBe(true);
    expect(ERROR_MESSAGES.fr[code as Cle]).toBeTruthy();
    expect(ERROR_MESSAGES.en[code as Cle]).toBeTruthy();
  });

  it('ne prend pas les clés internes pour des codes du contrat', () => {
    expect(isCodeErreur('RESEAU')).toBe(false);
    expect(isCodeErreur('INCONNU')).toBe(false);
  });

  it('choisit la langue demandée', () => {
    expect(errorMessage('CODE_EXPIRE', 'en')).toBe('This code has expired. Request a new one.');
    expect(errorMessage('CODE_EXPIRE', 'fr')).toBe('Ce code a expiré. Demandez-en un nouveau.');
  });
});
