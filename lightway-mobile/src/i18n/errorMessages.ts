import type { components } from '@/api/identite.schema';

export type CodeErreur = components['schemas']['CodeErreur'];
export type Langue = 'fr' | 'en';

type Messages = Record<CodeErreur | 'RESEAU' | 'DEFAUT' | 'REPONSE_INCOMPLETE' | 'SECOND_FACTEUR', string>;

/** Message affiché pour chaque code d'erreur du contrat, en français et en anglais. */
export const ERROR_MESSAGES: Record<Langue, Messages> = {
  fr: {
    VALIDATION: 'Veuillez vérifier les informations saisies.',
    IDENTIFIANT_EXISTANT: 'Cet identifiant est déjà utilisé.',
    CODE_INVALIDE: 'Ce code est incorrect. Vérifiez-le et réessayez.',
    CODE_EXPIRE: 'Ce code a expiré. Demandez-en un nouveau.',
    IDENTIFIANTS_INCORRECTS: 'Identifiant ou mot de passe incorrect.',
    COMPTE_NON_VERIFIE: 'Veuillez vérifier votre compte avant de vous connecter.',
    COMPTE_SUSPENDU: 'Ce compte est suspendu. Contactez le support.',
    JETON_GOOGLE_INVALIDE: 'La connexion Google est invalide ou a expiré. Réessayez.',
    SESSION_EXPIREE: 'Votre session a expiré. Veuillez vous reconnecter.',
    MOT_DE_PASSE_FAIBLE:
      'Le mot de passe doit contenir 10 caractères, une majuscule, une minuscule et un chiffre.',
    TROP_DE_TENTATIVES: 'Trop de tentatives. Veuillez réessayer plus tard.',
    NON_AUTHENTIFIE: 'Veuillez vous connecter pour continuer.',
    ACCES_INTERDIT: "Vous n'avez pas accès à cette fonctionnalité.",
    ERREUR_INTERNE: 'Une erreur est survenue. Veuillez réessayer.',
    ROUTE_INCONNUE: 'Cette fonctionnalité n’est pas disponible. Mettez l’application à jour.',
    SERVICE_INDISPONIBLE: 'Le service est momentanément indisponible. Réessayez dans un instant.',
    ERREUR_PASSERELLE: 'Le service est momentanément indisponible. Réessayez dans un instant.',
    DELAI_DEPASSE: 'Le serveur met trop de temps à répondre. Réessayez.',
    RESEAU: 'Impossible de contacter le serveur. Vérifiez votre connexion.',
    DEFAUT: 'Une erreur est survenue. Veuillez réessayer.',
    REPONSE_INCOMPLETE: 'La réponse de connexion est incomplète. Réessayez.',
    SECOND_FACTEUR: 'Ce compte doit se connecter depuis la plateforme web.',
  },
  en: {
    VALIDATION: 'Please check the information you entered.',
    IDENTIFIANT_EXISTANT: 'This email or phone number is already in use.',
    CODE_INVALIDE: 'This code is incorrect. Check it and try again.',
    CODE_EXPIRE: 'This code has expired. Request a new one.',
    IDENTIFIANTS_INCORRECTS: 'Incorrect email, phone number or password.',
    COMPTE_NON_VERIFIE: 'Please verify your account before signing in.',
    COMPTE_SUSPENDU: 'This account is suspended. Contact support.',
    JETON_GOOGLE_INVALIDE: 'Google sign-in is invalid or has expired. Try again.',
    SESSION_EXPIREE: 'Your session has expired. Please sign in again.',
    MOT_DE_PASSE_FAIBLE:
      'The password must have 10 characters, an uppercase letter, a lowercase letter and a digit.',
    TROP_DE_TENTATIVES: 'Too many attempts. Please try again later.',
    NON_AUTHENTIFIE: 'Please sign in to continue.',
    ACCES_INTERDIT: 'You do not have access to this feature.',
    ERREUR_INTERNE: 'Something went wrong. Please try again.',
    ROUTE_INCONNUE: 'This feature is not available. Update the app.',
    SERVICE_INDISPONIBLE: 'The service is temporarily unavailable. Try again in a moment.',
    ERREUR_PASSERELLE: 'The service is temporarily unavailable. Try again in a moment.',
    DELAI_DEPASSE: 'The server is taking too long to respond. Try again.',
    RESEAU: 'Unable to reach the server. Check your connection.',
    DEFAUT: 'Something went wrong. Please try again.',
    REPONSE_INCOMPLETE: 'The sign-in response is incomplete. Try again.',
    SECOND_FACTEUR: 'This account must sign in from the web platform.',
  },
};

/** Langue de l'appareil : anglais si la locale commence par « en », français sinon. */
export function deviceLanguage(): Langue {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? '';
    return locale.toLowerCase().startsWith('en') ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
}

export function isCodeErreur(value: unknown): value is CodeErreur {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ERROR_MESSAGES.fr, value) &&
    !['RESEAU', 'DEFAUT', 'REPONSE_INCOMPLETE', 'SECOND_FACTEUR'].includes(value);
}

/** Message à afficher pour un code d'erreur ou une erreur propre au client. */
export function errorMessage(key: keyof Messages, langue: Langue = deviceLanguage()): string {
  return ERROR_MESSAGES[langue][key];
}
