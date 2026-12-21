import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../../core/auth/AuthContext';

export function InicioScreen() {
  const router = useRouter();
  const { isAdmin, username, logout } = useAuth();

  const nombreMostrar = username || 'Pasajero';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ENCABEZADO AZUL MARINO */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {nombreMostrar.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={styles.subLabel}>Corredor Oriental · Quito</Text>
                <Text style={styles.greeting}>Hola, {nombreMostrar}</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              {/* Ícono de Perfil */}
              <TouchableOpacity
                style={styles.iconCircleBtn}
                onPress={() => router.push('/configuracion' as any)}
                activeOpacity={0.8}
              >
                <Ionicons name="person-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>

              {/* Ícono de Cerrar Sesión */}
              <TouchableOpacity
                style={styles.iconCircleBtn}
                onPress={logout}
                activeOpacity={0.8}
              >
                <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.heroTitle}>Ecovía en Vivo</Text>

          <Text style={styles.heroSubtitle}>
            Consulta el estado de las paradas y detecta unidades cercanas en tu
            recorrido.
          </Text>
        </View>

        {/* CONTENIDO PRINCIPAL */}
        <View style={styles.body}>
          {/* TARJETA DESTACADA: MAPA DE ESTACIONES */}
          <View style={styles.mapCard}>
            <View style={styles.mapCardHeader}>
              <View style={styles.mapIconBox}>
                <Ionicons name="map-outline" size={26} color="#00224D" />
              </View>
              <View style={styles.mapCardText}>
                <Text style={styles.mapCardTitle}>Mapa de Estaciones</Text>
                <Text style={styles.mapCardSubtitle}>
                  Visualiza paradas y unidades cercanas.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.mapButton}
              onPress={() => router.push('/estaciones/mapa')}
              activeOpacity={0.85}
            >
              <Text style={styles.mapButtonText}>Abrir mapa</Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color="#1A202C"
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>

          {/* FILA DE 2 TARJETAS: LISTA DE PARADAS Y ESCÁNER QR */}
          <View style={styles.gridRow}>
            <TouchableOpacity
              style={styles.gridCard}
              onPress={() => router.push('/estaciones')}
              activeOpacity={0.85}
            >
              <View style={styles.gridIconBox}>
                <Ionicons name="bus-outline" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.gridCardTitle}>Lista de Paradas</Text>
              <Text style={styles.gridCardSubtitle}>
                Orden y estado de estaciones.
              </Text>
              <View style={styles.gridCardFooter}>
                <Text style={styles.gridCardLink}>Ver listado</Text>
                <Ionicons name="arrow-forward" size={16} color="#00224D" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridCard}
              onPress={() => router.push('/explore')}
              activeOpacity={0.85}
            >
              <View style={styles.gridIconBox}>
                <Ionicons name="qr-code-outline" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.gridCardTitle}>Escáner QR</Text>
              <Text style={styles.gridCardSubtitle}>
                Valida el código QR en la parada.
              </Text>
              <View style={styles.gridCardFooter}>
                <Text style={styles.gridCardLink}>Abrir escáner</Text>
                <Ionicons name="arrow-forward" size={16} color="#00224D" />
              </View>
            </TouchableOpacity>
          </View>

          {/* PANEL DE ADMINISTRACIÓN (SOLO VISIBLE PARA SUPERUSUARIO / ADMIN) */}
          {isAdmin && (
            <TouchableOpacity
              style={styles.adminCard}
              onPress={() => router.push('/estaciones/admin')}
              activeOpacity={0.85}
            >
              <View style={styles.adminHeaderRow}>
                <View style={styles.adminIconBox}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={24}
                    color="#FFFFFF"
                  />
                </View>
                <View style={styles.adminTextWrap}>
                  <Text style={styles.adminTitle}>Panel de Administración</Text>
                  <Text style={styles.adminSubtitle}>
                    Insertar nuevas paradas, eliminar estaciones y agregar
                    unidades de Ecovía.
                  </Text>
                </View>
              </View>
              <View style={styles.adminFooter}>
                <Text style={styles.adminLink}>
                  Gestionar paradas y unidades
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#EA580C" />
              </View>
            </TouchableOpacity>
          )}

          {/* INFORMACIÓN DEL SERVICIO */}
          <View style={styles.sectionCard}>
            <View style={styles.infoHeaderRow}>
              <View style={styles.infoIconCircle}>
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color="#FF7A00"
                />
              </View>
              <Text style={styles.sectionTitle}>Información del servicio</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tarifa general</Text>
              <Text style={styles.infoValue}>$0.35 USD</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tarifa reducida</Text>
              <Text style={styles.infoValue}>
                $0.17 USD (estudiantes / 3ra edad)
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Horario habitual</Text>
              <Text style={styles.infoValue}>05:00 a 22:00</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#00224D',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  scrollContent: {
    paddingBottom: 28,
  },
  header: {
    backgroundColor: '#00224D',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 56,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#12386B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 17,
  },
  subLabel: {
    color: '#B8C7DC',
    fontSize: 12,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#12386B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  heroSubtitle: {
    color: '#D2DEED',
    fontSize: 13.5,
    lineHeight: 19,
  },
  body: {
    paddingHorizontal: 16,
    marginTop: -34,
    gap: 16,
  },
  mapCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    shadowColor: '#00224D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  mapCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  mapIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFEAD5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapCardText: {
    flex: 1,
  },
  mapCardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#00224D',
  },
  mapCardSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  mapButton: {
    backgroundColor: '#FF9538',
    borderRadius: 26,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapButtonText: {
    color: '#1A202C',
    fontSize: 15,
    fontWeight: '800',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5EBF2',
    shadowColor: '#00224D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  gridIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#00224D',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  gridCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#00224D',
    marginBottom: 4,
  },
  gridCardSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 14,
  },
  gridCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 10,
  },
  gridCardLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#00224D',
  },
  adminCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#FF9538',
    shadowColor: '#FF9538',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  adminHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  adminIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FF9538',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminTextWrap: {
    flex: 1,
  },
  adminTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#00224D',
    marginBottom: 3,
  },
  adminSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 17,
  },
  adminFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#FFEAD5',
    paddingTop: 10,
  },
  adminLink: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#EA580C',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5EBF2',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#00224D',
  },
  infoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  infoIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFEAD5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
  },
  infoLabel: {
    fontSize: 13.5,
    color: '#64748B',
    flex: 1,
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#00224D',
    textAlign: 'right',
    flex: 1,
  },
});