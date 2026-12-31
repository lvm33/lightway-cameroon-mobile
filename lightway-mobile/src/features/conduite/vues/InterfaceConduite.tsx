import { ORANGE } from '../carte/theme';
import { BandeauGpsPerdu, BandeauRecalcul } from '../composants/bandeaux';
import { BoutonRond, BoutonSignaler } from '../composants/boutons';
import { CarteManoeuvre, CarteManoeuvreCompacte } from '../composants/CarteManoeuvre';
import { ColonneVitesse, FeuilleBasse } from '../composants/feuille';
import { BarreRecherche, PiluleConduiteLibre, VoileHaut } from '../composants/haut-libre';
import { MessageCarte } from '../composants/MessageCarte';
import { Boite, usePlan } from '../composants/plan';
import { ProchainPoint } from '../composants/ProchainPoint';
import { Texte } from '../composants/Texte';
import type { EtatConduite } from '../vue-modeles/moteur-conduite';

interface InterfaceConduiteProps {
  etat: EtatConduite;
  /** La carte suit le véhicule. */
  suivi: boolean;
  message: string | null;
  carteEnEchec: boolean;
  onBasculerVoix: () => void;
  onRecentrer: () => void;
  /** Recherche et signalement : autres stories, pas encore disponibles. */
  onBientot: () => void;
  onQuitter: () => void;
  onAccueil: () => void;
  onReessayer: () => void;
  onFermerEchec: () => void;
}

/** Tout ce qui est posé sur la carte (maquettes 02, 09, 14, 15, 22 et 23). */
export function InterfaceConduite({
  etat,
  suivi,
  message,
  carteEnEchec,
  onBasculerVoix,
  onRecentrer,
  onBientot,
  onQuitter,
  onAccueil,
  onReessayer,
  onFermerEchec,
}: InterfaceConduiteProps) {
  const { paysage } = usePlan();
  const { guidage } = etat;
  const enRecalcul = etat.recalcul !== 'AUCUN';
  const prochain = enRecalcul ? undefined : etat.aVenir[0];
  return (
    <>
      <VoileHaut />
      <Attribution />

      {etat.signalPerdu ? <BandeauGpsPerdu ageMs={etat.agePositionMs} /> : null}
      {!etat.signalPerdu && enRecalcul ? (
        <BandeauRecalcul echec={etat.recalcul === 'ECHEC'} voixActive={etat.voixActive} />
      ) : null}
      {guidage && (etat.signalPerdu || paysage) ? <CarteManoeuvreCompacte guidage={guidage} /> : null}
      {guidage && !etat.signalPerdu && !paysage && !enRecalcul ? (
        <CarteManoeuvre guidage={guidage} />
      ) : null}
      {!guidage && !etat.signalPerdu && etat.session !== 'PREPARATION' ? (
        <>
          <BarreRecherche onPress={onBientot} />
          {etat.session === 'LIBRE' ? <PiluleConduiteLibre /> : null}
        </>
      ) : null}

      {paysage ? null : (
        <BoutonRond
          cx={316}
          cy={288}
          ancre="droite"
          icone={etat.voixActive ? 'voix' : 'muet'}
          libelle={etat.voixActive ? 'Couper la voix' : 'Activer la voix'}
          onPress={onBasculerVoix}
        />
      )}
      {paysage && suivi ? null : (
        <BoutonRond
          {...(paysage ? { cx: 546, cy: 200 } : { cx: 316, cy: 356 })}
          ancre="droite"
          icone="recentrer"
          couleurIcone={ORANGE}
          libelle="Recentrer la carte"
          onPress={onRecentrer}
        />
      )}
      {prochain ? <ProchainPoint prochain={prochain} approximatif={etat.signalPerdu} /> : null}
      <BoutonSignaler
        {...(paysage ? { cx: 546, cy: 290 } : { cx: 292, cy: 588 })}
        bas={!paysage}
        onPress={onBientot}
      />
      {paysage ? (
        <>
          <ColonneVitesse etat={etat} />
          <BoutonRond
            cx={48}
            cy={308}
            icone={etat.session === 'LIBRE' ? 'accueil' : 'fermer'}
            libelle={etat.session === 'LIBRE' ? 'Accueil' : 'Quitter la navigation'}
            onPress={etat.session === 'LIBRE' ? onAccueil : onQuitter}
          />
        </>
      ) : (
        <FeuilleBasse etat={etat} onQuitter={onQuitter} onAccueil={onAccueil} />
      )}

      {etat.localisation === 'REFUSEE' || etat.localisation === 'DESACTIVEE' ? (
        <MessageCarte
          texte={
            etat.localisation === 'REFUSEE'
              ? 'LightWay a besoin de votre position pour vous guider.'
              : 'Activez la localisation du téléphone pour être guidé.'
          }
          action={{ libelle: 'Réessayer', onPress: onReessayer }}
        />
      ) : message ? (
        <MessageCarte texte={message} />
      ) : carteEnEchec ? (
        <MessageCarte
          texte="Carte indisponible. Vérifiez votre connexion."
          action={{ libelle: 'Fermer', onPress: onFermerEchec }}
        />
      ) : null}
    </>
  );
}

/** Mention obligatoire des données de la carte, toujours visible (US-COND-05). */
function Attribution() {
  const { paysage, couleurs } = usePlan();
  return (
    <Boite {...(paysage ? { x: 88, y: 340 } : { x: 16, y: 626 })} l={120} h={14} bas>
      <Texte x={0} y={10} taille={10} poids={500} couleur={couleurs.secondaire}>
        © OpenStreetMap
      </Texte>
    </Boite>
  );
}
