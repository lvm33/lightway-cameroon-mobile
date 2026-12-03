// fetch simulé pour tous les tests : chaque test décrit les réponses attendues.
// Défini avant l'import des modules, car openapi-fetch mémorise fetch à sa création.
globalThis.fetch = jest.fn();

// Stockage sécurisé en mémoire.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: jest.fn(async (k: string, v: string) => void store.set(k, v)),
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    deleteItemAsync: jest.fn(async (k: string) => void store.delete(k)),
  };
});

jest.mock('expo-device', () => ({ modelName: 'Pixel 7', osName: 'Android', osVersion: '14' }));
