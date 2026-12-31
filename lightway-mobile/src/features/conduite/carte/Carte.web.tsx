import type { GeoJSONSource, Map } from 'maplibre-gl';
import { type ComponentRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Position } from '../domaine/types';
import { chargerMaplibre } from './charger-maplibre';
import { lireEnvirons, RAYON_LECTURE_PX } from './environs';
import { COUCHE_LIEUX, COUCHE_NUMEROS, COUCHES_ROUTES, styleCarte } from './style-carte';
import { couchesTraces, FORME_TRACE, geojsonTrace, type Traces } from './traces';
import { type CarteProps, dureeSuivi, margesVehicule, VUE_CAMEROUN } from './types';

const TRACES: (keyof Traces)[] = ['ancien', 'parcouru', 'itineraire'];

/** Carte MapLibre GL JS pour le web : même style, mêmes tracés et même caméra que sur mobile. */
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
  const conteneur = useRef<ComponentRef<typeof View>>(null);
  const [carte, setCarte] = useState<Map | null>(null);
  const [stylePret, setStylePret] = useState(false);
  /** Change à chaque mouvement de la carte : les repères sont replacés. */
  const [, setMouvement] = useState(0);
  const dernierSuiviMs = useRef(0);
  const style = useMemo(() => styleCarte(theme, echelle), [theme, echelle]);
  const rappels = useRef({ onDeplacee, onEchec });
  useEffect(() => {
    rappels.current = { onDeplacee, onEchec };
  });

  useEffect(() => {
    let instance: Map | null = null;
    let annule = false;
    void (async () => {
      try {
        const maplibre = await chargerMaplibre();
        if (annule) return;
        instance = new maplibre.Map({
          container: conteneur.current as unknown as HTMLElement,
          ...VUE_CAMEROUN,
          attributionControl: false,
          pitchWithRotate: false,
        });
        instance.on('move', () => setMouvement((n) => n + 1));
        instance.on('movestart', (evenement) => {
          if ('originalEvent' in evenement && evenement.originalEvent) rappels.current.onDeplacee();
        });
        setCarte(instance);
      } catch {
        if (!annule) rappels.current.onEchec();
      }
    })();
    return () => {
      annule = true;
      instance?.remove();
    };
  }, []);

  useEffect(() => {
    if (!carte) return;
    // Changer de style efface les tracés : ils sont recréés au-dessus de la nouvelle carte.
    carte.setStyle(style, { diff: false });
    const preparer = () => {
      for (const trace of TRACES)
        carte.addSource(trace, { type: 'geojson', data: geojsonTrace(null) });
      for (const { id, trace, paint } of couchesTraces(theme, echelle))
        carte.addLayer(
          { id: `trace-${id}`, type: 'line', source: trace, layout: FORME_TRACE, paint },
          COUCHE_NUMEROS,
        );
      setStylePret(true);
    };
    carte.once('style.load', preparer);
    return () => {
      carte.off('style.load', preparer);
      setStylePret(false);
    };
  }, [carte, style, theme, echelle]);

  const { ancien, parcouru, itineraire } = traces;
  useEffect(() => {
    if (!carte || !stylePret) return;
    const tous = { ancien, parcouru, itineraire };
    for (const trace of TRACES)
      carte.getSource<GeoJSONSource>(trace)?.setData(geojsonTrace(tous[trace]));
  }, [carte, stylePret, ancien, parcouru, itineraire]);

  useEffect(() => {
    carte?.resize();
  }, [carte, largeur, hauteur]);

  const { x, y } = pointVehicule;
  useEffect(() => {
    if (!carte || !vehicule || !suivi) return;
    const maintenant = Date.now();
    const vue = {
      center: [vehicule.position.lon, vehicule.position.lat] as [number, number],
      zoom,
      bearing: vehicule.cap,
      padding: margesVehicule({ x, y }, largeur, hauteur),
    };
    if (dernierSuiviMs.current === 0) carte.jumpTo(vue);
    else
      carte.easeTo({
        ...vue,
        duration: dureeSuivi(maintenant - dernierSuiviMs.current),
        easing: (t) => t,
      });
    dernierSuiviMs.current = maintenant;
  }, [carte, vehicule, suivi, zoom, x, y, largeur, hauteur]);

  useImperativeHandle(
    ref,
    () => ({
      async lireEnvirons(p) {
        if (!carte || !stylePret) return { routes: [] };
        const centre = carte.project([p.lon, p.lat]);
        const r = RAYON_LECTURE_PX * echelle;
        const routes = carte.queryRenderedFeatures(
          [
            [centre.x - r, centre.y - r],
            [centre.x + r, centre.y + r],
          ],
          { layers: COUCHES_ROUTES },
        );
        return lireEnvirons(p, routes, carte.queryRenderedFeatures({ layers: [COUCHE_LIEUX] }));
      },
    }),
    [carte, stylePret, echelle],
  );

  const placer = (p: Position) => {
    const { x: gauche, y: haut } = carte!.project([p.lon, p.lat]);
    return { left: gauche, top: haut };
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <View ref={conteneur} style={styles.conteneur} />
      {carte ? (
        <View style={[StyleSheet.absoluteFill, styles.reperes]}>
          {points.map((point) => (
            <View key={point.id} style={[styles.repere, placer(point)]}>
              {dessinerPoint(point)}
            </View>
          ))}
          {vehicule && !suivi ? (
            <View style={[styles.repere, placer(vehicule.position)]}>
              {dessinerVehicule(carte.getBearing())}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Pas de position absolue ici : la feuille de style de MapLibre impose « relative ».
  conteneur: { width: '100%', height: '100%' },
  reperes: { overflow: 'hidden', pointerEvents: 'none' },
  repere: { position: 'absolute', transform: [{ translateX: '-50%' }, { translateY: '-50%' }] },
});
