import { View } from 'react-native';

import { BLANC, NOIR, ORANGE, ROUGE_LIMITE } from '../carte/theme';
import { formaterDuree, formaterHeure, texteDistance } from '../domaine/formatage';
import type { ProchainPoint } from '../domaine/types';
import { CATEGORIES } from '../domaine/categories';
import type { EtatConduite } from '../vue-modeles/moteur-conduite';
import { BoutonRond } from './boutons';
import { Boite, Fond, usePlan } from './plan';
import { Texte } from './Texte';

/** Feuille basse : vitesse à gauche, itinéraire ou route actuelle à droite (maquettes 02 et 09). */
export function FeuilleBasse({
  etat,
  onQuitter,
  onAccueil,
}: {
  etat: EtatConduite;
  onQuitter: () => void;
  onAccueil: () => void;
}) {
  const { e, couleurs, marges } = usePlan();
  const { guidage } = etat;
  return (
    <>
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 152 * e + marges.bas,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: -0.5 * e,
            left: -0.5 * e,
            right: -0.5 * e,
            bottom: -e,
            borderTopLeftRadius: 32 * e,
            borderTopRightRadius: 32 * e,
            backgroundColor: couleurs.surface,
            borderWidth: e,
            borderColor: couleurs.bordure,
          }}
        />
      </View>
      <Boite x={0} y={648} l={360} h={152} ancre="large" bas>
        <View style={{ alignItems: 'center', paddingTop: 10 * e }}>
          <View
            style={{
              width: 56 * e,
              height: 6 * e,
              borderRadius: 3 * e,
              backgroundColor: couleurs.poignee,
            }}
          />
        </View>
        <Vitesse etat={etat} x={24} y={84} />
        <LimiteVitesse limiteKmh={guidage?.limiteKmh ?? null} cx={124} cy={64} />
        {guidage ? <TempsRestant etat={etat} /> : <RouteActuelle etat={etat} />}
        {guidage ? (
          <View style={{ position: 'absolute', left: 24 * e, right: 24 * e, top: 118 * e }}>
            <Progression part={guidage.progression} />
          </View>
        ) : null}
      </Boite>
      {etat.session === 'LIBRE' ? (
        <BoutonRond
          cx={316}
          cy={712}
          ancre="droite"
          bas
          dansFeuille
          icone="accueil"
          libelle="Accueil"
          onPress={onAccueil}
        />
      ) : (
        <BoutonRond
          cx={316}
          cy={712}
          ancre="droite"
          bas
          dansFeuille
          icone="fermer"
          libelle="Quitter la navigation"
          onPress={onQuitter}
        />
      )}
    </>
  );
}

/** Colonne de droite en paysage (maquette 23). */
export function ColonneVitesse({ etat }: { etat: EtatConduite }) {
  const { e, couleurs } = usePlan();
  const { guidage, heureArriveeMs } = etat;
  return (
    <Boite x={604} y={24} l={180} h={312} ancre="droite">
      <Fond rayon={32} couleur={couleurs.surface} trait={couleurs.bordure} />
      <Vitesse etat={etat} x={90} y={80} centree />
      <LimiteVitesse limiteKmh={guidage?.limiteKmh ?? null} cx={90} cy={146} />
      {guidage ? (
        <>
          <Texte
            x={90}
            y={208}
            taille={24}
            poids={700}
            couleur={couleurs.texte}
            ancre="milieu"
            largeur={180}
          >
            {formaterDuree(guidage.dureeRestanteS)}
          </Texte>
          <Texte
            x={90}
            y={230}
            taille={14}
            poids={500}
            couleur={couleurs.secondaire}
            ancre="milieu"
            largeur={180}
          >
            {`Arrivée ${formaterHeure(heureArriveeMs ?? 0)}`}
          </Texte>
          <View style={{ position: 'absolute', left: 20 * e, right: 20 * e, top: 276 * e }}>
            <Progression part={guidage.progression} />
          </View>
        </>
      ) : null}
    </Boite>
  );
}

function Vitesse({
  etat: { vitesseKmh },
  x,
  y,
  centree,
}: {
  etat: EtatConduite;
  x: number;
  y: number;
  centree?: boolean;
}) {
  const { couleurs } = usePlan();
  const ancre = centree ? { ancre: 'milieu' as const, largeur: 180 } : {};
  return (
    <>
      <Texte
        x={x}
        y={y}
        // Trois chiffres : plus petits, pour ne pas toucher le panneau de limitation.
        taille={vitesseKmh !== null && vitesseKmh >= 100 && !centree ? 38 : 56}
        poids={700}
        couleur={vitesseKmh === null ? couleurs.secondaire : couleurs.texte}
        {...ancre}
      >
        {vitesseKmh ?? '--'}
      </Texte>
      <Texte x={x} y={y + 20} taille={12} poids={500} couleur={couleurs.secondaire} {...ancre}>
        km/h
      </Texte>
    </>
  );
}

/** Panneau de limitation ; absent quand elle est inconnue. */
function LimiteVitesse({
  limiteKmh,
  cx,
  cy,
}: {
  limiteKmh: number | null;
  cx: number;
  cy: number;
}) {
  const { e } = usePlan();
  if (limiteKmh === null) return null;
  return (
    <View
      accessible
      accessibilityLabel={`Limitation à ${limiteKmh} km/h`}
      style={{
        position: 'absolute',
        left: (cx - 28) * e,
        top: (cy - 28) * e,
        width: 56 * e,
        height: 56 * e,
      }}
    >
      <Fond rayon={28} couleur={BLANC} trait={ROUGE_LIMITE} epaisseur={6} />
      <Texte x={28} y={36} taille={22} poids={700} couleur={NOIR} ancre="milieu" largeur={56}>
        {limiteKmh}
      </Texte>
    </View>
  );
}

function TempsRestant({ etat: { guidage, heureArriveeMs, recalcul } }: { etat: EtatConduite }) {
  const { couleurs } = usePlan();
  if (!guidage) return null;
  const heure = formaterHeure(heureArriveeMs ?? 0);
  return (
    <>
      <Texte x={172} y={60} taille={24} poids={700} couleur={couleurs.texte}>
        {formaterDuree(guidage.dureeRestanteS)}
      </Texte>
      <Texte x={172} y={82} taille={14} poids={500} couleur={couleurs.secondaire} largeur={114}>
        {recalcul === 'AUCUN'
          ? `${heure} · ${texteDistance(guidage.distanceRestanteM)}`
          : `Arrivée ${heure}`}
      </Texte>
    </>
  );
}

function RouteActuelle({ etat }: { etat: EtatConduite }) {
  const { couleurs } = usePlan();
  const { session, nomRoute, lieu, aVenir, echecDepart } = etat;
  let titre = [nomRoute, lieu].filter(Boolean).join(' · ') || (etat.vehicule ? 'En route' : 'Localisation');
  let detail = resume(aVenir[1]);
  if (session === 'PREPARATION') {
    titre = echecDepart ? 'Itinéraire' : 'Calcul…';
    detail = echecDepart ? 'Nouvel essai…' : 'Itinéraire en cours';
  } else if (session === 'ARRIVEE') {
    titre = 'Arrivé';
    detail = 'À destination';
  }
  return (
    <>
      <Texte x={172} y={60} taille={18} poids={700} couleur={couleurs.texte} largeur={114}>
        {titre}
      </Texte>
      <Texte x={172} y={82} taille={14} poids={500} couleur={couleurs.secondaire} largeur={114}>
        {detail}
      </Texte>
    </>
  );
}

/** « Péage à 18 km » : le point qui suit celui de la pastille. */
const resume = (suivant: ProchainPoint | undefined) =>
  suivant
    ? `${CATEGORIES[suivant.point.categorie].libelle} à ${texteDistance(suivant.distanceM)}`
    : '';

function Progression({ part }: { part: number }) {
  const { e, couleurs } = usePlan();
  return (
    <View style={{ height: 6 * e, borderRadius: 3 * e, backgroundColor: couleurs.piste }}>
      <View
        style={{
          width: `${Math.max(2, part * 100)}%`,
          height: 6 * e,
          borderRadius: 3 * e,
          backgroundColor: ORANGE,
        }}
      />
    </View>
  );
}
