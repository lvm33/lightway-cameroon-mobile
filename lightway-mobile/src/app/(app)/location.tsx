import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Linking, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { colors } from '@/constants/tokens';
import { useDrivingSpeed } from '@/hooks/useDrivingSpeed';
import { useDesignScale } from '@/hooks/useDesignScale';
import { addFavorite } from '@/services/favoritesStorage';
import { getLocationChoice, saveLocationChoice, type LocationChoice } from '@/services/locationConsentStorage';
import { calculateRoute, searchNearby, searchPlaces, type Place, type PlaceCategory, type RoutePlan } from '@/services/conduiteApi';
import { suggestCameroonCity } from '@/utils/cameroonPlaceSuggestion';
import { shouldLockSearch } from '@/utils/speedLock';
import { createManualTrip } from '@/utils/manualTrip';

type Screen = 'consent' | 'manual';
type PlaceField = 'origin' | 'destination';
type PlaceParams = { destinationId?: string; destinationName?: string; destinationAddress?: string; destinationLat?: string; destinationLon?: string };

const SERVICE_CATEGORIES: { id: PlaceCategory; label: string }[] = [
  { id: 'fuel', label: 'Stations-service' }, { id: 'hotel', label: 'Hôtels' },
  { id: 'hospital', label: 'Hôpitaux' }, { id: 'emergency', label: 'Secours' },
  { id: 'toll', label: 'Péages' }, { id: 'rest_area', label: 'Aires de repos' },
];

export default function LocationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<PlaceParams>();
  const scale = useDesignScale();
  const [screen, setScreen] = useState<Screen>('consent');
  const [choice, setChoice] = useState<LocationChoice>('unknown');
  const [originQuery, setOriginQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState(params.destinationName ?? '');
  const [origin, setOrigin] = useState<Place | null>(null);
  const [destination, setDestination] = useState<Place | null>(() => {
    const latitude = Number(params.destinationLat);
    const longitude = Number(params.destinationLon);
    if (!params.destinationId || !params.destinationName || !params.destinationAddress || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    return { id: params.destinationId, name: params.destinationName, address: params.destinationAddress, latitude, longitude };
  });
  const [searchField, setSearchField] = useState<PlaceField | null>(null);
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [message, setMessage] = useState('');
  const [routePlan, setRoutePlan] = useState<RoutePlan | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState('0');
  const [nearby, setNearby] = useState<Place[]>([]);
  const [nearbyCategory, setNearbyCategory] = useState<PlaceCategory | null>(null);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [favoritePending, setFavoritePending] = useState<Place | null>(null);
  const [favoriteLabel, setFavoriteLabel] = useState('');
  const [savingFavorite, setSavingFavorite] = useState(false);
  const settingsOpened = useRef(false);
  const searchGeneration = useRef(0);
  const speedKmh = useDrivingSpeed(choice === 'accepted');
  const inputLocked = shouldLockSearch(speedKmh);
  const selectedRoute = routePlan?.alternatives.find((item) => item.id === selectedRouteId) ?? routePlan?.alternatives[0] ?? null;

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const saved = await getLocationChoice();
      if (!mounted) return;
      setChoice(saved);
      if (saved === 'refused') setScreen('manual');
      if (saved === 'accepted') {
        const permission = await Location.getForegroundPermissionsAsync();
        if (!mounted) return;
        if (permission.granted) setScreen('manual');
        else {
          setChoice('unknown');
          await saveLocationChoice('unknown');
        }
      }
    })();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || !settingsOpened.current) return;
      settingsOpened.current = false;
      void (async () => {
        const permission = await Location.getForegroundPermissionsAsync();
        if (permission.granted) {
          await saveLocationChoice('accepted');
          setChoice('accepted');
          setScreen('manual');
        }
      })();
    });
    return () => subscription.remove();
  }, []);

  const searchForPlace = useCallback(async (field: PlaceField) => {
    const query = field === 'origin' ? originQuery : destinationQuery;
    if (query.trim().length < 3 || inputLocked) return;
    const generation = ++searchGeneration.current;
    setSearching(true);
    setSearchField(field);
    setRoutePlan(null);
    setMessage('');
    try {
      const places = await searchPlaces(query, field === 'destination' ? origin ?? undefined : undefined);
      if (generation !== searchGeneration.current) return;
      setResults(places);
      if (places.length === 0) {
        const suggestion = suggestCameroonCity(query);
        setMessage(suggestion ? `Aucun résultat. Essayez « ${suggestion} ».` : 'Aucun résultat. Vérifiez l’orthographe ou essayez un nom de ville plus court.');
      } else setMessage('');
    } catch (error) {
      if (generation === searchGeneration.current) {
        setResults([]);
        setMessage(error instanceof Error ? error.message : 'La recherche a échoué. Réessayez.');
      }
    } finally {
      if (generation === searchGeneration.current) setSearching(false);
    }
  }, [destinationQuery, inputLocked, origin, originQuery]);

  useEffect(() => {
    if (screen !== 'manual' || !searchField || inputLocked) return;
    const query = searchField === 'origin' ? originQuery : destinationQuery;
    if (query.trim().length < 3) {
      const timer = setTimeout(() => { setResults([]); setMessage(''); }, 0);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => void searchForPlace(searchField), 1_000);
    return () => clearTimeout(timer);
  }, [destinationQuery, inputLocked, originQuery, screen, searchField, searchForPlace]);

  const openPhoneSettings = async () => {
    settingsOpened.current = true;
    try { await Linking.openSettings(); }
    catch {
      settingsOpened.current = false;
      Alert.alert('Réglages indisponibles', 'Ouvrez les réglages de votre téléphone pour autoriser l’accès à la position.');
    }
  };

  const continueWithoutPosition = async () => {
    await saveLocationChoice('refused');
    setChoice('refused');
    setScreen('manual');
  };

  const selectPlace = (field: PlaceField, place: Place) => {
    if (field === 'origin') { setOrigin(place); setOriginQuery(place.name); }
    else { setDestination(place); setDestinationQuery(place.name); }
    setSearchField(null);
    setResults([]);
    setMessage('');
    setRoutePlan(null);
  };

  const beginSavingFavorite = (place: Place) => { setFavoritePending(place); setFavoriteLabel(place.name); };
  const saveFavorite = async () => {
    if (!favoritePending || !favoriteLabel.trim()) return;
    setSavingFavorite(true);
    try { await addFavorite(favoritePending, favoriteLabel); setFavoritePending(null); setMessage('Lieu ajouté aux favoris.'); }
    catch { Alert.alert('Favori non enregistré', 'Le stockage local est indisponible. Réessayez.'); }
    finally { setSavingFavorite(false); }
  };

  const prepareTrip = async () => {
    const pair = createManualTrip(originQuery, destinationQuery);
    if (!pair || !origin || !destination) { setMessage('Recherchez et choisissez un point de départ et une destination.'); return; }
    setPreparing(true);
    setMessage('');
    try {
      const plan = await calculateRoute(origin, destination);
      setRoutePlan(plan);
      setSelectedRouteId(plan.alternatives[0]?.id ?? '0');
      if (plan.alternatives.length === 0) setMessage('Aucun itinéraire n’a été trouvé. Essayez d’autres lieux.');
    } catch (error) { setRoutePlan(null); setMessage(error instanceof Error ? error.message : 'Le calcul de l’itinéraire a échoué.'); }
    finally { setPreparing(false); }
  };

  const findNearby = async (category: PlaceCategory) => {
    if (!origin) { setMessage('Choisissez d’abord un point de départ pour chercher les lieux proches.'); return; }
    setNearbyCategory(category);
    setLoadingNearby(true);
    try { setNearby(await searchNearby(category, origin)); }
    catch (error) { setNearby([]); setMessage(error instanceof Error ? error.message : 'La recherche de lieux proches a échoué.'); }
    finally { setLoadingNearby(false); }
  };

  if (screen === 'consent') return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={[styles.consentContent, { paddingHorizontal: 28 * scale }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Retour à l’accueil" onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹  Retour</Text></Pressable>
        <View style={styles.consentBody}>
          <View style={styles.locationIcon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Text style={styles.locationGlyph}>⌖</Text></View>
          <Text style={[styles.eyebrow, { fontSize: 12 * scale }]}>VOTRE CONFIDENTIALITÉ</Text>
          <Text style={[styles.title, { fontSize: 29 * scale, lineHeight: 36 * scale }]}>Activez la localisation</Text>
          <Text style={[styles.description, { fontSize: 15 * scale, lineHeight: 23 * scale }]}>LightWay utilise votre position pour vous guider pendant un trajet et verrouiller la saisie si vous roulez. Vous gardez le choix : sans position, aucun suivi GPS ne démarre.</Text>
          <View style={styles.privacyNote}><Text style={styles.privacyNoteText}>Les lieux recherchés et choisis sont transmis au service cartographique. La position actuelle du téléphone n’est lue que si vous autorisez la localisation.</Text></View>
        </View>
        <View style={styles.consentActions}>
          <AppButton title="Ouvrir les réglages" onPress={() => void openPhoneSettings()} scale={scale} style={styles.primary} />
          <Pressable accessibilityRole="button" onPress={() => void continueWithoutPosition()} style={styles.continue}><Text style={styles.continueText}>Continuer sans position</Text></Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={[styles.manualContent, { padding: 22 * scale }]} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={() => setScreen('consent')} style={styles.back}><Text style={styles.backText}>‹  Modifier mon choix</Text></Pressable>
        <Text style={[styles.eyebrow, { fontSize: 12 * scale }]}>MODE SANS POSITION</Text>
        <Text style={[styles.title, { fontSize: 29 * scale, lineHeight: 36 * scale }]}>Préparer un trajet</Text>
        <Text style={[styles.description, { fontSize: 15 * scale, lineHeight: 23 * scale }]}>Recherchez les lieux et choisissez vous-même le départ et l’arrivée. La position actuelle du téléphone n’est pas utilisée si vous avez refusé l’accès.</Text>
        {inputLocked && <Text accessibilityLiveRegion="polite" style={styles.lockNotice}>Saisie verrouillée : le véhicule roule à {Math.round(speedKmh ?? 0)} km/h. Arrêtez-vous pour modifier le trajet.</Text>}

        <Text style={styles.label}>Point de départ</Text>
        <TextInput accessibilityLabel="Rechercher le point de départ" editable={!inputLocked} value={originQuery} onFocus={() => setSearchField('origin')} onChangeText={(value) => { setOriginQuery(value); setOrigin(null); setRoutePlan(null); setSearchField('origin'); setMessage(''); }} placeholder="Ex. Marché central, Yaoundé" placeholderTextColor="#777" style={[styles.input, inputLocked && styles.disabledInput]} returnKeyType="search" onSubmitEditing={() => void searchForPlace('origin')} />
        <Text style={styles.label}>Destination</Text>
        <TextInput accessibilityLabel="Rechercher la destination" editable={!inputLocked} value={destinationQuery} onFocus={() => setSearchField('destination')} onChangeText={(value) => { setDestinationQuery(value); setDestination(null); setRoutePlan(null); setSearchField('destination'); setMessage(''); }} placeholder="Ex. Aéroport international" placeholderTextColor="#777" style={[styles.input, inputLocked && styles.disabledInput]} returnKeyType="search" onSubmitEditing={() => void searchForPlace('destination')} />

        {searching && <Text style={styles.helper}>Recherche de lieux…</Text>}
        {searchField && results.length > 0 && <View style={styles.results} accessibilityLabel="Résultats de recherche">
          {results.map((place) => <View key={place.id} style={styles.resultOptionRow}>
            <Pressable accessibilityRole="button" onPress={() => selectPlace(searchField, place)} style={styles.resultOptionBody}>
              <Text style={styles.resultOptionName}>{place.name}</Text><Text style={styles.resultOptionAddress}>{place.address}{place.distanceMeters !== undefined ? ` · ${formatDistance(place.distanceMeters)}` : ''}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Ajouter ${place.name} aux favoris`} onPress={() => beginSavingFavorite(place)} style={styles.favoriteButton}><Text style={styles.favoriteButtonText}>☆</Text></Pressable>
          </View>)}
        </View>}

        {origin && <View style={styles.nearbySection}>
          <Text style={styles.sectionTitle}>Services proches du départ</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {SERVICE_CATEGORIES.map((category) => <Pressable key={category.id} accessibilityRole="button" onPress={() => void findNearby(category.id)} style={[styles.categoryChip, nearbyCategory === category.id && styles.categoryChipSelected]}><Text style={[styles.categoryText, nearbyCategory === category.id && styles.categoryTextSelected]}>{category.label}</Text></Pressable>)}
          </ScrollView>
          {loadingNearby && <Text style={styles.helper}>Recherche des services…</Text>}
          {nearbyCategory && !loadingNearby && nearby.map((place) => <View key={place.id} style={styles.nearbyItem}><Text style={styles.resultOptionName}>{place.name}</Text><Text style={styles.resultOptionAddress}>{place.address} · {formatDistance(place.distanceMeters ?? 0)}</Text></View>)}
          {nearbyCategory && !loadingNearby && nearby.length === 0 && <Text style={styles.helper}>Aucun service trouvé dans les données cartographiques.</Text>}
        </View>}

        {message !== '' && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
        <AppButton title={preparing ? 'Calcul en cours…' : 'Préparer l’itinéraire'} onPress={() => void prepareTrip()} disabled={preparing || inputLocked} scale={scale} style={styles.routeButton} />
        {routePlan && <View style={styles.routeCard}>
          <Text style={styles.resultTitle}>Choix d’itinéraire</Text>
          {routePlan.alternatives.map((option, index) => <Pressable key={option.id} accessibilityRole="button" accessibilityState={{ selected: option.id === selectedRoute?.id }} onPress={() => setSelectedRouteId(option.id)} style={[styles.alternative, option.id === selectedRoute?.id && styles.alternativeSelected]}>
            <Text style={styles.alternativeTitle}>{index === 0 ? 'Itinéraire recommandé' : `Variante ${index}`}</Text>
            <Text style={styles.alternativeSummary}>{formatDistance(option.distanceMeters)} · {formatDuration(option.durationSeconds)}</Text>
          </Pressable>)}
          {selectedRoute && <>
            <Text style={styles.routeEndpoints}>{origin?.name}  →  {destination?.name}</Text>
            {selectedRoute.steps.map((step, index) => <Text key={`${selectedRoute.id}-${index}-${step.roadName}`} style={styles.routeStep}>{index + 1}. {step.instruction}{step.roadName ? ` · ${step.roadName}` : ''} ({formatDistance(step.distanceMeters)})</Text>)}
            <Pressable accessibilityRole="button" onPress={() => destination && beginSavingFavorite(destination)} style={styles.saveArrival}><Text style={styles.saveArrivalText}>☆  Enregistrer l’arrivée en favori</Text></Pressable>
            <Text style={styles.resultHint}>Trajet calculé à partir des lieux choisis. Votre position n’a pas été consultée.</Text>
          </>}
        </View>}
        <Text style={styles.attribution}>Recherche et données cartographiques : © OpenStreetMap contributors</Text>
      </ScrollView>

      <Modal visible={favoritePending !== null} transparent animationType="fade" onRequestClose={() => setFavoritePending(null)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Nommer ce favori</Text>
          <TextInput autoFocus accessibilityLabel="Nom du favori" value={favoriteLabel} onChangeText={setFavoriteLabel} maxLength={60} placeholder="Ex. Maison" placeholderTextColor="#777" style={styles.modalInput} />
          <View style={styles.modalActions}>
            <Pressable accessibilityRole="button" onPress={() => setFavoritePending(null)}><Text style={styles.continueText}>Annuler</Text></Pressable>
            <Pressable accessibilityRole="button" disabled={savingFavorite || !favoriteLabel.trim()} onPress={() => void saveFavorite()}><Text style={styles.saveArrivalText}>{savingFavorite ? 'Enregistrement…' : 'Enregistrer'}</Text></Pressable>
          </View>
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}

function formatDistance(meters: number): string { return meters >= 1_000 ? `${(meters / 1_000).toFixed(1)} km` : `${Math.round(meters)} m`; }
function formatDuration(seconds: number): string {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours} h ${String(minutes).padStart(2, '0')} min` : `${minutes} min`;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.black },
  consentContent: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 28 },
  consentBody: { flexGrow: 1, justifyContent: 'center', paddingBottom: 24 },
  back: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 16 },
  backText: { color: '#D3D3D3', fontFamily: 'Outfit_500Medium', fontSize: 15 },
  locationIcon: { width: 112, height: 112, borderRadius: 56, marginBottom: 30, alignSelf: 'center', backgroundColor: '#171717', borderWidth: 1, borderColor: '#292929', alignItems: 'center', justifyContent: 'center' },
  locationGlyph: { color: colors.orange, fontSize: 54, lineHeight: 62 },
  eyebrow: { color: colors.orange, fontFamily: 'Outfit_600SemiBold', letterSpacing: 1.1, marginBottom: 9, textAlign: 'center' },
  title: { color: colors.white, fontFamily: 'Outfit_800ExtraBold', marginBottom: 12, textAlign: 'center' },
  description: { color: '#B8B8B8', fontFamily: 'Outfit_400Regular', marginBottom: 18, textAlign: 'center' },
  privacyNote: { borderWidth: 1, borderColor: '#315344', borderRadius: 14, padding: 14, backgroundColor: '#111C18' },
  privacyNoteText: { color: '#B8C7C0', fontFamily: 'Outfit_400Regular', fontSize: 13, lineHeight: 20, textAlign: 'center' },
  consentActions: { gap: 3 }, primary: { width: '100%', minHeight: 48 },
  continue: { alignItems: 'center', paddingVertical: 15 }, continueText: { color: '#D3D3D3', fontFamily: 'Outfit_600SemiBold', fontSize: 15 },
  manualContent: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingBottom: 40 },
  label: { color: '#E6E6E6', fontFamily: 'Outfit_500Medium', fontSize: 13, marginBottom: 7, marginTop: 12 },
  input: { color: colors.white, borderColor: '#3A3A3A', borderWidth: 1, backgroundColor: '#151515', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 13, fontFamily: 'Outfit_400Regular', fontSize: 14 },
  disabledInput: { opacity: 0.5 }, lockNotice: { color: '#F5B653', backgroundColor: '#241B0E', borderRadius: 12, padding: 12, fontFamily: 'Outfit_600SemiBold', fontSize: 13, lineHeight: 19, marginBottom: 8 },
  helper: { color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 12, lineHeight: 18, marginTop: 9 },
  results: { marginTop: 8, borderWidth: 1, borderColor: '#333', borderRadius: 12, overflow: 'hidden' },
  resultOptionRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151515', borderBottomWidth: 1, borderBottomColor: '#292929' },
  resultOptionBody: { flex: 1, paddingHorizontal: 12, paddingVertical: 11 }, resultOptionName: { color: colors.white, fontFamily: 'Outfit_600SemiBold', fontSize: 14 },
  resultOptionAddress: { color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 12, marginTop: 3 },
  favoriteButton: { paddingHorizontal: 15, paddingVertical: 12 }, favoriteButtonText: { color: colors.orange, fontSize: 23 },
  message: { color: '#F5B653', fontFamily: 'Outfit_500Medium', fontSize: 13, lineHeight: 19, marginTop: 12 },
  nearbySection: { marginTop: 18 }, sectionTitle: { color: colors.white, fontFamily: 'Outfit_700Bold', fontSize: 16, marginBottom: 9 },
  categoryRow: { gap: 8, paddingRight: 6 }, categoryChip: { borderWidth: 1, borderColor: '#3A3A3A', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  categoryChipSelected: { borderColor: colors.orange, backgroundColor: '#2A1B0A' }, categoryText: { color: '#D0D0D0', fontFamily: 'Outfit_500Medium', fontSize: 12 }, categoryTextSelected: { color: colors.orange },
  nearbyItem: { borderBottomWidth: 1, borderBottomColor: '#292929', paddingVertical: 9 },
  routeButton: { width: '100%', minHeight: 48, marginTop: 18 }, routeCard: { borderRadius: 14, padding: 15, marginTop: 16, backgroundColor: '#14241D', borderWidth: 1, borderColor: '#315344' },
  resultTitle: { color: '#61D09B', fontFamily: 'Outfit_700Bold', fontSize: 16, marginBottom: 7 },
  alternative: { backgroundColor: '#0D1712', borderWidth: 1, borderColor: '#263C30', borderRadius: 12, padding: 11, marginTop: 7 }, alternativeSelected: { borderColor: colors.orange, backgroundColor: '#24190D' },
  alternativeTitle: { color: colors.white, fontFamily: 'Outfit_600SemiBold', fontSize: 13 }, alternativeSummary: { color: '#C0C0C0', fontFamily: 'Outfit_400Regular', fontSize: 12, marginTop: 3 },
  routeEndpoints: { color: '#D5D5D5', fontFamily: 'Outfit_500Medium', fontSize: 13, lineHeight: 19, marginTop: 12, marginBottom: 4 },
  routeStep: { color: '#D0D0D0', fontFamily: 'Outfit_400Regular', fontSize: 12, lineHeight: 18, marginTop: 5 },
  saveArrival: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 6 }, saveArrivalText: { color: colors.orange, fontFamily: 'Outfit_600SemiBold', fontSize: 13 },
  resultHint: { color: '#AFC2B8', fontFamily: 'Outfit_400Regular', fontSize: 12, lineHeight: 18, marginTop: 11 },
  attribution: { color: '#777', fontFamily: 'Outfit_400Regular', fontSize: 10, textAlign: 'center', lineHeight: 15, marginTop: 24 },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.72)' },
  modalCard: { width: '100%', maxWidth: 420, padding: 20, borderRadius: 18, backgroundColor: '#1A1A1A', gap: 16 },
  modalTitle: { color: colors.white, fontFamily: 'Outfit_700Bold', fontSize: 18 },
  modalInput: { color: colors.white, backgroundColor: '#101010', borderRadius: 12, borderWidth: 1, borderColor: '#3A3A3A', paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Outfit_400Regular', fontSize: 15 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});