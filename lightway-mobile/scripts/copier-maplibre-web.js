/**
 * Copie MapLibre GL JS dans public/maplibre/, où la version web le charge tel quel. Metro mettrait
 * plusieurs minutes à retraiter ce fichier déjà minifié, et n'en publierait pas le worker.
 * Lancé après chaque npm install : la copie suit la version installée.
 */
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const source = path.join(racine, 'node_modules/maplibre-gl/dist');
const cible = path.join(racine, 'public/maplibre');

fs.mkdirSync(cible, { recursive: true });
for (const fichier of ['maplibre-gl.mjs', 'maplibre-gl-worker.mjs', 'maplibre-gl.css']) {
  fs.copyFileSync(path.join(source, fichier), path.join(cible, fichier));
}
fs.writeFileSync(
  path.join(cible, 'charger.mjs'),
  "import * as maplibre from './maplibre-gl.mjs';\nglobalThis.maplibregl = maplibre;\n",
);
