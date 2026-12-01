// Service d'authentification SIMULÉ — à remplacer par votre API (Spring Boot / NestJS…)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Compte de démonstration : aicha.ndong@exemple.cm / Lightway2026
export async function signIn(identifier: string, password: string): Promise<boolean> {
  await wait(700);
  return identifier.trim().toLowerCase() === 'aicha.ndong@exemple.cm' && password === 'Lightway2026';
}

export async function signUp(_data: { name: string; contact: string; password: string }): Promise<boolean> {
  await wait(700);
  return true;
}

// Code de démonstration : 481712
export async function verifyCode(code: string): Promise<boolean> {
  await wait(600);
  return code === '481712';
}

export async function resendCode(_contact: string): Promise<void> {
  await wait(400);
}

export const isEmail = (v: string) => v.includes('@');

export function maskContact(contact: string): string {
  if (isEmail(contact)) {
    const [user, domain] = contact.split('@');
    return `${user.slice(0, 2)}•••@${domain}`;
  }
  const d = contact.replace(/\D/g, '').replace(/^237/, '');
  if (d.length < 3) return contact;
  return `+237 ${d[0]}•• ••• •• ${d.slice(-2)}`;
}
