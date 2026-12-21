import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../core/auth/AuthContext';

export default function ConfiguracionScreen() {
  const router = useRouter();
  const { username, isAdmin } = useAuth();

  const [vibracion, setVibracion] = useState(true);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Oculta la barra doble automática de Expo Router */}
      <Stack.Screen options={{ headerShown: false }} />

      {/* ENCABEZADO ÚNICO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* PERFIL (SOLO LECTURA) */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Mi cuenta</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Nombre de usuario</Text>
            <Text style={styles.value}>{username || 'Pasajero'}</Text>
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <Text style={styles.label}>Rol actual</Text>
            <Text style={[styles.badge, isAdmin && styles.badgeAdmin]}>
              {isAdmin ? 'Administrador' : 'Pasajero'}
            </Text>
          </View>
        </View>

        {/* PREFERENCIAS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferencias</Text>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <Text style={styles.label}>Vibración al escanear QR</Text>
            <Switch
              value={vibracion}
              onValueChange={setVibracion}
              trackColor={{ false: '#CBD5E1', true: '#FF9538' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#00224D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#00224D',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#12386B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#F3F6FA',
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5EBF2',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#00224D',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  label: { fontSize: 14, color: '#475569' },
  value: { fontSize: 14, fontWeight: '700', color: '#00224D' },
  badge: {
    backgroundColor: '#EEF2F6',
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeAdmin: {
    backgroundColor: '#FFEAD5',
    color: '#C25900',
  },
});