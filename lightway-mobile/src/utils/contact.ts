/** Indique si l'identifiant saisi est une adresse e-mail (sinon, un numéro de téléphone). */
export const isEmail = (value: string): boolean => value.includes('@');

/**
 * Masque un identifiant comme dans les maquettes : « aicha.n•••@exemple.cm »,
 * « +237 6•• •• •• 42 ».
 */
export function maskContact(contact: string): string {
  if (isEmail(contact)) {
    const [user, domain] = contact.split('@');
    const keep = Math.max(1, Math.ceil(user.length * 0.6));
    return `${user.slice(0, keep)}•••@${domain}`;
  }
  const digits = contact.replace(/\D/g, '').replace(/^237/, '');
  if (digits.length < 3) return contact;
  return `+237 ${digits[0]}•• •• •• ${digits.slice(-2)}`;
}

/**
 * Met l'identifiant au format attendu par l'API : e-mail en minuscules, ou numéro
 * camerounais au format E.164 (+237…). « 6 90 00 00 00 » devient « +237690000000 ».
 */
export function normalizeIdentifiant(value: string): string {
  const trimmed = value.trim();
  if (isEmail(trimmed)) return trimmed.toLowerCase();

  let digits = trimmed.replace(/[\s.\-()]/g, '');
  if (digits.startsWith('00')) digits = `+${digits.slice(2)}`;
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('237') && digits.length === 12) return `+${digits}`;
  if (/^[26]\d{8}$/.test(digits)) return `+237${digits}`;
  return digits;
}

/**
 * Sépare « Prénom Nom » en deux champs pour l'API : le premier mot est le prénom, le reste
 * le nom. Renvoie null s'il manque l'un des deux (2 caractères au moins chacun).
 */
export function splitFullName(fullName: string): { prenom: string; nom: string } | null {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return null;
  const [prenom, ...rest] = words;
  const nom = rest.join(' ');
  if (prenom.length < 2 || nom.length < 2) return null;
  return { prenom: prenom.slice(0, 60), nom: nom.slice(0, 60) };
}
