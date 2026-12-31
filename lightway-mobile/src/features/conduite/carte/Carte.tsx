import {
  Camera,
  type CameraRef,
  GeoJSONSource,
  Layer,
  LogManager,
  Map,
  type MapRef,
  Marker,
} from '@maplibre/maplibre-react-native';
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { lireEnvirons, RAYON_LECTURE_PX } from './environs';
import { COUCHE_LIEUX, COUCHE_NUMEROS, COUCHES_ROUTES, styleCarte } from './style-carte';
import { couchesTraces, FORME_TRACE, geojsonTrace } from './traces';
import { type CarteProps, dureeSuivi, margesVehicule, VUE_CAMEROUN } from './types';

// Sans réseau, chaque tuile manquante est une erreur : c'est normal sur la route, et MapLibre les
// redemande au retour du réseau. Rendre true évite qu'elles s'affichent par-dessus la conduite.
LogManager.onLog(({ message }) => /Failed to load tile|Invalid geometry/.test(message));

/** Carte MapLibre native (Android et iOS). La version web est dans Carte.web.tsx. */
export function Carte({
  ref,
  theme,
  echelle,
  largeur,
  hauteur,
  vehicule,
  suivi,
  pointVehicule,
  zoom,
  traces,
  points,
  dessinerPoint,
  dessinerVehicule,
  onDeplacee,
  onEchec,
}: CarteProps) {
  const carte = useRef<MapRef>(null);
  const camera = useRef<CameraRef>(null);
  const dernierSuiviMs = useRef(0);
  const [capCarte, setCapCarte] = useState(0);
  const style = useMemo(() => styleCarte(theme, echelle), [theme, echelle]);
  const couches = useMemo(() => couchesTraces(theme, echelle), [theme, echelle]);
  const donnees = {
    ancien: useMemo(() => geojsonTrace(traces.ancien), [traces.ancien]),
    parcouru: useMemo(() => geojsonTrace(traces.parcouru), [traces.parcouru]),
    itineraire: useMemo(() => geojsonTrace(traces.itineraire), [traces.itineraire]),
  };

  useImperativeHandle(
    ref,
    () => ({
      async lireEnvirons(p) {
        if (!carte.current) return { routes: [] };
        const [x, y] = await carte.current.project([p.lon, p.lat]);
        const r = RAYON_LECTURE_PX * echelle;
        const [routes, lieux] = await Promise.all([
          carte.current.queryRenderedFeatures(
            [
              [x - r, y - r],
              [x + r, y + r],
            ],
            { layers: COUCHES_ROUTES },
          ),
          carte.current.queryRenderedFeatures({ layers: [COUCHE_LIEUX] }),
        ]);
        return lireEnvirons(p, routes, lieux);
      },
    }),
    [echelle],
  );

  const { x, y } = pointVehicule;
  useEffect(() => {
    if (!vehicule || !suivi) return;
    const maintenant = Date.now();
    const ecouleMs = maintenant - dernierSuiviMs.current;
    const vue = {
      center: [vehicule.position.lon, vehicule.position.lat] as [number, number],
      zoom,
      bearing: vehicule.cap,
      padding: margesVehicule({ x, y }, largeur, hauteur),
    };
    if (dernierSuiviMs.current === 0) camera.current?.jumpTo(vue);
    else camera.current?.easeTo({ ...vue, duration: dureeSuivi(ecouleMs), easing: 'linear' });
    dernierSuiviMs.current = maintenant;
  }, [vehicule, suivi, zoom, x, y, largeur, hauteur]);

  return (
    <Map
      ref={carte}
      style={StyleSheet.absoluteFill}
      mapStyle={style}
      // La mention « © OpenStreetMap » est affichée en permanence par l'écran.
      attribution={false}
      logo={false}
      compass={false}
      touchPitch={false}
      onRegionWillChange={({ nativeEvent }) => {
        if (nativeEvent.userInteraction) onDeplacee();
      }}
      onRegionDidChange={({ nativeEvent }) => setCapCarte(nativeEvent.bearing)}
      onDidFailLoadingMap={onEchec}
    >
      <Camera ref={camera} initialViewState={VUE_CAMEROUN} />
      {couches.map(({ id, trace, paint }) => (
        <GeoJSONSource key={id} id={`trace-${id}`} data={donnees[trace]}>
          <Layer
            id={`trace-${id}`}
            type="line"
            layout={FORME_TRACE}
            paint={paint}
            beforeId={COUCHE_NUMEROS}
          />
        </GeoJSONSource>
      ))}
      {points.map((point) => (
        <Marker key={point.id} id={point.id} lngLat={[point.lon, point.lat]}>
          {dessinerPoint(point)}
        </Marker>
      ))}
      {vehicule && !suivi ? (
        <Marker id="vehicule" lngLat={[vehicule.position.lon, vehicule.position.lat]}>
          {dessinerVehicule(capCarte)}
        </Marker>
      ) : null}
    </Map>
  );
}
