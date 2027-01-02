import React, { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { colors } from '@/constants/tokens';
import { useDesignScale } from '@/hooks/useDesignScale';
import { deleteFavorite, getFavorites, renameFavorite } from '@/services/favoritesStorage';
import type { SavedPlace } from '@/utils/favorites';

export default function FavoritesScreen() {
  const router = useRouter();
  const scale = useDesignScale();
  const [favorites, setFavorites] = useState<SavedPlace[]>([]);
  const [editing, setEditing] = useState<SavedPlace | null>(null);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);

  useFocusEffect(useCallback(() => {
    void getFavorites().then(setFavorites);
  }, []));

  const confirmDelete = (item: SavedPlace) => {
    Alert.alert('Supprimer ce favori ?', `« ${item.name} » sera retiré de votre liste.`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => void deleteFavorite(item.id).then(setFavorites) },
    ]);
  };

  const saveRename = async () => {
    if (!editing || !label.trim()) return;
    setBusy(true);
    try {
      setFavorites(await renameFavorite(editing.id, label));
      setEditing(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={[styles.content, { padding: 22 * scale }]}>
        <Text style={[styles.title, { fontSize: 28 * scale }]}>Favoris</Text>
        <Text style={styles.subtitle}>Vos lieux enregistrés, accessibles en un geste.</Text>
        {favorites.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Aucun favori pour le moment</Text>
            <Text style={styles.subtitle}>Recherchez un lieu et ajoutez-le à vos favoris depuis son résultat ou l’itinéraire.</Text>
            <AppButton title="Rechercher un lieu" onPress={() => router.push('/(app)/location')} style={styles.action} />
          </View>
        ) : favorites.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.address}>{item.address}</Text>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/(app)/location', params: { destinationId: item.id, destinationName: item.name, destinationAddress: item.address, destinationLat: String(item.latitude), destinationLon: String(item.longitude) } })} style={styles.routeAction}>
                <Text style={styles.routeText}>Itinéraire</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => { setEditing(item); setLabel(item.name); }} style={styles.smallAction}>
                <Text style={styles.smallText}>Renommer</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => confirmDelete(item)} style={styles.smallAction}>
                <Text style={styles.deleteText}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
      <Modal visible={editing !== null} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Renommer le favori</Text>
            <TextInput autoFocus accessibilityLabel="Nom du favori" value={label} onChangeText={setLabel} style={styles.input} maxLength={60} />
            <View style={styles.modalActions}>
              <Pressable accessibilityRole="button" onPress={() => setEditing(null)}><Text style={styles.smallText}>Annuler</Text></Pressable>
              <Pressable accessibilityRole="button" disabled={busy || !label.trim()} onPress={() => void saveRename()}><Text style={styles.routeText}>{busy ? 'Enregistrement…' : 'Enregistrer'}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.black },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { color: colors.white, fontFamily: 'Outfit_800ExtraBold', marginBottom: 6 },
  subtitle: { color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 13, lineHeight: 20 },
  empty: { marginTop: 32, gap: 12 },
  emptyTitle: { color: colors.white, fontFamily: 'Outfit_700Bold', fontSize: 18 },
  action: { width: '100%', marginTop: 8 },
  card: { marginTop: 14, padding: 15, borderRadius: 16, backgroundColor: '#171717', borderWidth: 1, borderColor: '#292929' },
  name: { color: colors.white, fontFamily: 'Outfit_700Bold', fontSize: 16 },
  address: { color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 12, lineHeight: 18, marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14, flexWrap: 'wrap' },
  routeAction: { backgroundColor: colors.orange, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  routeText: { color: colors.black, fontFamily: 'Outfit_600SemiBold', fontSize: 13 },
  smallAction: { paddingVertical: 8 },
  smallText: { color: '#D0D0D0', fontFamily: 'Outfit_500Medium', fontSize: 12 },
  deleteText: { color: '#FF746B', fontFamily: 'Outfit_500Medium', fontSize: 12 },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.72)' },
  modalCard: { width: '100%', maxWidth: 420, padding: 20, borderRadius: 18, backgroundColor: '#1A1A1A', gap: 16 },
  modalTitle: { color: colors.white, fontFamily: 'Outfit_700Bold', fontSize: 18 },
  input: { color: colors.white, backgroundColor: '#101010', borderRadius: 12, borderWidth: 1, borderColor: '#3A3A3A', paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Outfit_400Regular', fontSize: 15 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});