import { validateStyleMin } from '@maplibre/maplibre-gl-style-spec';

import { AXES_NATIONAUX, NUMEROS_AXES } from '../axes-nationaux';
import { lireEnvirons } from '../environs';
import { COUCHE_LIEUX, COUCHE_NUMEROS, COUCHES_ROUTES, styleCarte } from '../style-carte';
import { couchesTraces, geojsonTrace } from '../traces';
import { margesVehicule } from '../types';

describe('styleCarte', () => {
  it.each(['nuit', 'jour'] as const)('est un style MapLibre valide (%s)', (theme) => {
    const style = styleCarte(theme, 1.1);
    expect(validateStyleMin(style)).toEqual([]);
    const ids = style.layers.map((l) => l.id);
    // Les tracés s'insèrent sous les textes : aucun trait ne doit suivre la couche des numéros.
    const apres = style.layers.slice(ids.indexOf(COUCHE_NUMEROS));
    expect(apres.every((l) => l.type === 'symbol')).toBe(true);
    // Le recalage lit ces couches : les renommer le casserait sans erreur visible.
    expect(ids).toEqual(expect.arrayContaining([...COUCHES_ROUTES, COUCHE_LIEUX, COUCHE_NUMEROS]));
  });

  it('montre les dix axes nationaux et leur numéro dès la vue du pays', () => {
    const { layers, sources } = styleCarte('nuit', 1);
    expect(AXES_NATIONAUX.features.map((f) => f.properties.ref)).toEqual(
      Array.from({ length: 10 }, (_, i) => `N${i + 1}`),
    );
    expect(sources.axes).toMatchObject({ data: AXES_NATIONAUX });
    expect(sources['numeros-axes']).toMatchObject({ data: NUMEROS_AXES });
    expect(NUMEROS_AXES.features).toHaveLength(10);
    for (const id of ['axes-cameroun', 'numeros-axes'])
      expect(layers.find((l) => l.id === id)).not.toHaveProperty('minzoom');
    // Au zoom 8, les tuiles prennent le relais sans trou ni doublon.
    expect(layers.find((l) => l.id === 'numeros-axes')).toMatchObject({ maxzoom: 8 });
    expect(layers.find((l) => l.id === 'numeros-routes')).toMatchObject({ minzoom: 8 });
  });
});

describe('tracés', () => {
  it('garde l’itinéraire au-dessus de l’ancien, avec son liseré dessous', () => {
    expect(couchesTraces('nuit', 1).map((c) => c.id)).toEqual([
      'ancien-lisere',
      'ancien',
      'parcouru',
      'itineraire-lisere',
      'itineraire',
    ]);
  });

  it('rend une collection vide sans tracé', () => {
    expect(geojsonTrace(null).features).toEqual([]);
    expect(geojsonTrace([{ lat: 4, lon: 9 }]).features).toEqual([]);
    expect(
      geojsonTrace([
        { lat: 4, lon: 9 },
        { lat: 5, lon: 10 },
      ]).features[0].geometry,
    ).toEqual({ type: 'LineString', coordinates: [[9, 4], [10, 5]] });
  });
});

it('place le véhicule au point de la maquette avec les marges de la caméra', () => {
  const m = margesVehicule({ x: 177, y: 500 }, 360, 800);
  expect(m).toEqual({ top: 200, bottom: 0, left: 0, right: 6 });
  expect(m.left + (360 - m.left - m.right) / 2).toBe(177);
  expect(m.top + (800 - m.top - m.bottom) / 2).toBe(500);
});

it('lit les routes, leur numéro et la localité la plus proche', () => {
  const ligne = [
    [11.5, 3.8],
    [11.6, 3.9],
  ];
  const lieu = (nom: string, lon: number) => ({
    geometry: { type: 'Point' as const, coordinates: [lon, 3.8] },
    properties: { name: nom },
  });
  const environs = lireEnvirons(
    { lat: 3.8, lon: 11.5 },
    [
      { geometry: { type: 'LineString', coordinates: ligne }, properties: { ref: 'N 3;P11' } },
      {
        geometry: { type: 'MultiLineString', coordinates: [ligne, ligne] },
        properties: { name: 'Main Street', 'name:fr': 'Grand-Rue', oneway: 1 },
      },
      { geometry: { type: 'Point', coordinates: [0, 0] }, properties: {} },
    ],
    [lieu('Mfou', 11.7), lieu('Yaoundé', 11.51)],
  );
  expect(environs.lieu).toBe('Yaoundé');
  expect(environs.routes.map((r) => [r.nom, r.sensUnique])).toEqual([
    ['N3', false],
    ['Grand-Rue', true],
    ['Grand-Rue', true],
  ]);
  expect(environs.routes[0].points[0]).toEqual({ lat: 3.8, lon: 11.5 });
});
