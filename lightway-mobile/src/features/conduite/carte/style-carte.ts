import type {
  ExpressionSpecification,
  LayerSpecification,
  StyleSpecification,
} from '@maplibre/maplibre-gl-style-spec';

import { AXES_NATIONAUX, NUMEROS_AXES } from './axes-nationaux';
import type { ThemeConduite } from './theme';

/** Tuiles OpenStreetMap au schéma OpenMapTiles, sans clé. */
const TUILES = 'https://tiles.openfreemap.org';

const COULEURS = {
  nuit: {
    fond: '#0E0F11',
    ilot: '#121417',
    vegetation: '#0F1A13',
    eau: '#0B1824',
    routeMineure: '#1F2226',
    routeMajeure: '#30343A',
    contourMajeur: '#30343A',
    // Vus de tout le pays, les axes doivent ressortir : plus clairs que dans la vue de conduite.
    axeNational: '#6E737A',
    libelle: '#6E737A',
    libelleNational: '#A3A3A3',
  },
  jour: {
    fond: '#EEF0F2',
    ilot: '#E4E7EA',
    vegetation: '#DCEBDD',
    eau: '#BFD9F2',
    routeMineure: '#FFFFFF',
    routeMajeure: '#FFFFFF',
    contourMajeur: '#D5D9DE',
    axeNational: '#8A8A8A',
    libelle: '#5F5F5F',
    libelleNational: '#5F5F5F',
  },
} as const;

/** Couches relues autour du véhicule pour le recaler sur la route. */
export const COUCHES_ROUTES = ['routes-nommees', 'routes-mineures', 'routes-majeures'];
export const COUCHE_LIEUX = 'lieux';
/** Première couche de textes : les tracés se placent dessous, pour ne pas les couper. */
export const COUCHE_NUMEROS = 'numeros-routes';

const MAJEURES = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary'];
/** Zoom à partir duquel les tuiles donnent le numéro des routes. */
const ZOOM_NUMEROS = 8;
const NATIONALES = ['motorway', 'trunk', 'primary'];
const LIEUX = ['city', 'town', 'village', 'suburb', 'quarter', 'neighbourhood'];

const classe = (valeurs: string[]): ExpressionSpecification => [
  'match',
  ['get', 'class'],
  valeurs,
  true,
  false,
];

/** Largeur en pixels de la maquette à l'échelle de conduite (zoom 16), plus fine de loin. */
const largeur = (loin: number, conduite: number): ExpressionSpecification => [
  'interpolate',
  ['exponential', 1.4],
  ['zoom'],
  5,
  loin,
  12,
  Math.max(loin, conduite * 0.35),
  16,
  conduite,
  20,
  conduite * 3,
];

/**
 * Style de la carte. echelle : pixels de l'écran pour un pixel de la maquette (360 × 800).
 */
export function styleCarte(theme: ThemeConduite, echelle: number): StyleSpecification {
  const c = COULEURS[theme];
  const e = echelle;
  const routes = { source: 'osm', 'source-layer': 'transportation' } as const;
  const lignes = { 'line-cap': 'round', 'line-join': 'round' } as const;
  const couleurAxe: ExpressionSpecification = [
    'interpolate',
    ['linear'],
    ['zoom'],
    9,
    c.axeNational,
    13,
    c.routeMajeure,
  ];
  const layers: LayerSpecification[] = [
    { id: 'fond', type: 'background', paint: { 'background-color': c.fond } },
    {
      id: 'vegetation',
      type: 'fill',
      source: 'osm',
      'source-layer': 'landcover',
      filter: classe(['wood', 'grass', 'wetland']),
      paint: { 'fill-color': c.vegetation },
    },
    {
      id: 'quartiers',
      type: 'fill',
      source: 'osm',
      'source-layer': 'landuse',
      minzoom: 11,
      paint: { 'fill-color': c.ilot },
    },
    {
      id: 'parcs',
      type: 'fill',
      source: 'osm',
      'source-layer': 'park',
      paint: { 'fill-color': c.vegetation },
    },
    {
      id: 'eau',
      type: 'fill',
      source: 'osm',
      'source-layer': 'water',
      paint: { 'fill-color': c.eau },
    },
    {
      id: 'cours-eau',
      type: 'line',
      source: 'osm',
      'source-layer': 'waterway',
      layout: lignes,
      paint: { 'line-color': c.eau, 'line-width': largeur(0.8, 8 * e) },
    },
    {
      id: 'batiments',
      type: 'fill',
      source: 'osm',
      'source-layer': 'building',
      minzoom: 14,
      paint: { 'fill-color': c.ilot },
    },
    {
      id: 'routes-mineures',
      type: 'line',
      ...routes,
      minzoom: 11,
      filter: classe(['minor', 'service', 'track']),
      layout: lignes,
      paint: { 'line-color': c.routeMineure, 'line-width': largeur(0.5, 5 * e) },
    },
    {
      id: 'contours-majeurs',
      type: 'line',
      ...routes,
      minzoom: 10,
      filter: classe(MAJEURES),
      layout: lignes,
      paint: { 'line-color': c.contourMajeur, 'line-width': largeur(1.5, 12 * e) },
    },
    {
      id: 'routes-majeures',
      type: 'line',
      ...routes,
      minzoom: 8,
      filter: classe(MAJEURES),
      layout: lignes,
      paint: { 'line-color': c.routeMajeure, 'line-width': largeur(1, 10 * e) },
    },
    {
      id: 'axes-nationaux',
      type: 'line',
      ...routes,
      filter: classe(NATIONALES),
      layout: lignes,
      paint: { 'line-color': couleurAxe, 'line-width': largeur(1.6 * e, 10 * e) },
    },
    {
      id: 'axes-cameroun',
      type: 'line',
      source: 'axes',
      maxzoom: ZOOM_NUMEROS,
      layout: lignes,
      paint: { 'line-color': couleurAxe, 'line-width': 1.6 * e },
    },
    {
      // Presque invisible : porte le nom et le numéro des routes, lus pour le recalage.
      id: 'routes-nommees',
      type: 'line',
      source: 'osm',
      'source-layer': 'transportation_name',
      minzoom: 12,
      paint: { 'line-color': c.routeMajeure, 'line-opacity': 0.01, 'line-width': 1 },
    },
    {
      id: 'frontieres',
      type: 'line',
      source: 'osm',
      'source-layer': 'boundary',
      filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
      paint: { 'line-color': c.libelle, 'line-width': 1, 'line-dasharray': [4, 3] },
    },
    {
      id: COUCHE_NUMEROS,
      type: 'symbol',
      source: 'osm',
      'source-layer': 'transportation_name',
      minzoom: ZOOM_NUMEROS,
      filter: ['all', classe(NATIONALES), ['has', 'ref']],
      layout: {
        'symbol-placement': 'line',
        'symbol-spacing': 180,
        'text-field': ['get', 'ref'],
        'text-font': ['Noto Sans Bold'],
        'text-size': 11 * e,
        'text-rotation-alignment': 'viewport',
        'text-pitch-alignment': 'viewport',
      },
      paint: {
        'text-color': c.libelleNational,
        'text-halo-color': c.fond,
        'text-halo-width': 2,
      },
    },
    {
      id: COUCHE_LIEUX,
      type: 'symbol',
      source: 'osm',
      'source-layer': 'place',
      filter: classe(LIEUX),
      layout: {
        'text-field': ['coalesce', ['get', 'name:fr'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 12 * e,
        'text-max-width': 8,
        'symbol-sort-key': ['get', 'rank'],
      },
      paint: {
        'text-color': ['interpolate', ['linear'], ['zoom'], 9, c.libelleNational, 13, c.libelle],
        'text-halo-color': c.fond,
        'text-halo-width': 1.5,
      },
    },
    {
      id: 'numeros-axes',
      type: 'symbol',
      source: 'numeros-axes',
      maxzoom: ZOOM_NUMEROS,
      layout: {
        'text-field': ['get', 'ref'],
        'text-font': ['Noto Sans Bold'],
        'text-size': 11 * e,
        // Les dix numéros restent visibles, même près du nom d'une ville.
        'text-allow-overlap': true,
      },
      paint: {
        'text-color': c.libelleNational,
        'text-halo-color': c.fond,
        'text-halo-width': 2,
      },
    },
  ];
  return {
    version: 8,
    glyphs: `${TUILES}/fonts/{fontstack}/{range}.pbf`,
    sources: {
      osm: { type: 'vector', url: `${TUILES}/planet` },
      axes: { type: 'geojson', data: AXES_NATIONAUX },
      'numeros-axes': { type: 'geojson', data: NUMEROS_AXES },
    },
    layers,
  };
}
