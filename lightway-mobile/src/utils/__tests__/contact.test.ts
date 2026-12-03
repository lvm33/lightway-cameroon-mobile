import { maskContact, normalizeIdentifiant, splitFullName } from '../contact';

describe('normalizeIdentifiant', () => {
  it.each([
    ['6 90 00 00 00', '+237690000000'],
    ['690-00-00-00', '+237690000000'],
    ['237690000000', '+237690000000'],
    ['00237690000000', '+237690000000'],
    ['+237 690 00 00 00', '+237690000000'],
    ['  Aicha.Ndong@Exemple.CM ', 'aicha.ndong@exemple.cm'],
  ])('%s devient %s', (entree, attendu) => {
    expect(normalizeIdentifiant(entree)).toBe(attendu);
  });

  it('renvoie une chaîne vide pour une saisie vide', () => {
    expect(normalizeIdentifiant('   ')).toBe('');
  });
});

describe('splitFullName', () => {
  it('sépare le prénom du nom', () => {
    expect(splitFullName('Aïcha Ndong')).toEqual({ prenom: 'Aïcha', nom: 'Ndong' });
    expect(splitFullName('  Jean  Paul Mbarga ')).toEqual({ prenom: 'Jean', nom: 'Paul Mbarga' });
  });

  it('refuse un seul mot ou un mot trop court', () => {
    expect(splitFullName('Aïcha')).toBeNull();
    expect(splitFullName('A Ndong')).toBeNull();
  });
});

describe('maskContact', () => {
  it('masque un e-mail et un numéro', () => {
    expect(maskContact('aicha.ndong@exemple.cm')).toBe('aicha.n•••@exemple.cm');
    expect(maskContact('+237690000042')).toBe('+237 6•• •• •• 42');
  });
});
