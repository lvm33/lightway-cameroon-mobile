/** Indique si l'identifiant saisi est une adresse e-mail (sinon, un numéro de téléphone). */
export const isEmail = (value: string): boolean => value.includes('@');

/** Masque un identifiant pour l'afficher sans le révéler en entier : « ai•••@exemple.cm », « +237 6•• ••• •• 42 ». */
export function maskContact(contact: string): string {
  if (isEmail(contact)) {
    const [user, domain] = contact.split('@');
    return `${user.slice(0, 2)}•••@${domain}`;
  }
  const digits = contact.replace(/\D/g, '').replace(/^237/, '');
  if (digits.length < 3) return contact;
  return `+237 ${digits[0]}•• ••• •• ${digits.slice(-2)}`;
}
