type MapLibre = typeof import('maplibre-gl');

/** Fichiers copiés après chaque installation par scripts/copier-maplibre-web.js. */
const DOSSIER = '/maplibre';

let chargement: Promise<MapLibre> | null = null;

/** Web seulement : charge MapLibre GL JS et sa feuille de style, une seule fois. */
export function chargerMaplibre(): Promise<MapLibre> {
  chargement ??= new Promise<MapLibre>((resolve, reject) => {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = `${DOSSIER}/maplibre-gl.css`;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = `${DOSSIER}/charger.mjs`;
    script.onload = () => resolve((globalThis as unknown as { maplibregl: MapLibre }).maplibregl);
    script.onerror = () => {
      // Un échec réseau n'est pas définitif : le prochain affichage réessaie.
      chargement = null;
      reject(new Error('MapLibre GL JS introuvable'));
    };
    document.head.append(style, script);
  });
  return chargement;
}
