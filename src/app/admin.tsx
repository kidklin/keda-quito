import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../core/auth/AuthContext';

export default function AdminScreen() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Panel de Administrador</Text>
      <Text style={styles.subtitle}>Gestión de estaciones y unidades Ecovía</Text>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F7F9F9' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#0F6B5B', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#4B5563', marginBottom: 32 },
  logoutBtn: { backgroundColor: '#DC2626', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  logoutText: { color: '#FFF', fontWeight: 'bold' },
});