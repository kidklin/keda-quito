import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "../../../../constants/Colors";
import { useAuth } from "../../../../core/auth/AuthContext";

export function InicioScreen() {
  const router = useRouter();
  const { isAdmin, username, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.contenedor}>
        {/* Encabezado */}
        <View style={styles.header}>
          <Text style={styles.etiqueta}>CORREDOR ORIENTAL • QUITO</Text>
          <Text style={styles.titulo}>Ecovía en Vivo</Text>
          <Text style={styles.subtitulo}>
            Consulta el estado de las paradas y detecta unidades cercanas en tu
            recorrido.
          </Text>
        </View>

        {/* Tarjeta 1: Ir al Mapa */}
        <TouchableOpacity
          style={[styles.tarjeta, styles.tarjetaPrincipal]}
          activeOpacity={0.85}
          onPress={() => router.push("/estaciones/mapa")}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.iconCircleAccent}>
              <Ionicons name="map" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.tarjetaTituloBlanco}>Mapa de Estaciones</Text>
          </View>
          <Text style={styles.tarjetaDescBlanco}>
            Visualiza las paradas en el mapa y verifica si hay una Ecovía
            cerca.
          </Text>
          <Text style={styles.accionNaranja}>Abrir mapa →</Text>
        </TouchableOpacity>

        {/* Tarjeta 2: Ir a la Lista */}
        <TouchableOpacity
          style={styles.tarjeta}
          activeOpacity={0.85}
          onPress={() => router.push("/estaciones")}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.iconCircleDark}>
              <Ionicons name="bus" size={20} color={Colors.accent} />
            </View>
            <Text style={styles.tarjetaTitulo}>Lista de Paradas</Text>
          </View>
          <Text style={styles.tarjetaDesc}>
            Revisa el orden completo de las estaciones y cuáles están
            disponibles.
          </Text>
          <Text style={styles.accionPrimaria}>Ver listado →</Text>
        </TouchableOpacity>

        {/* Tarjeta 3: Escáner QR y Sensores (Cámara + Acelerómetro) */}
        <TouchableOpacity
          style={styles.tarjeta}
          activeOpacity={0.85}
          onPress={() => router.push("/explore")}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.iconCircleDark}>
              <Ionicons name="qr-code-outline" size={20} color={Colors.accent} />
            </View>
            <Text style={styles.tarjetaTitulo}>Escáner QR y Sensores</Text>
          </View>
          <Text style={styles.tarjetaDesc}>
            Escanea el código QR de la parada con la cámara o monitorea el
            movimiento de la unidad con el acelerómetro.
          </Text>
          <Text style={styles.accionPrimaria}>Abrir escáner y sensores →</Text>
        </TouchableOpacity>

        {/* Tarjeta 4: Panel de Administración (solo admins) */}
        {isAdmin && (
          <TouchableOpacity
            style={[
              styles.tarjeta,
              { borderWidth: 1.5, borderColor: Colors.accent },
            ]}
            activeOpacity={0.85}
            onPress={() => router.push("/estaciones/admin")}
          >
            <View style={styles.cardTopRow}>
              <View style={styles.iconCircleAccent}>
                <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.tarjetaTitulo}>Panel de Administración</Text>
            </View>
            <Text style={styles.tarjetaDesc}>
              Insertar nuevas paradas, eliminar estaciones y agregar unidades de
              Ecovía.
            </Text>
            <Text style={styles.accionNaranja}>
              Gestionar paradas y unidades →
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={logout}
          style={styles.logoutBtn}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color={Colors.accent} style={{ marginRight: 6 }} />
          <Text style={styles.logoutText}>
            Cerrar sesión ({username})
          </Text>
        </TouchableOpacity>

        {/* Bloque informativo del servicio */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitulo}>Información del servicio</Text>
          <View style={styles.filaInfo}>
            <Text style={styles.infoLabel}>Tarifa general:</Text>
            <Text style={styles.infoValor}>$0.35 USD</Text>
          </View>
          <View style={styles.filaInfo}>
            <Text style={styles.infoLabel}>Tarifa reducida:</Text>
            <Text style={styles.infoValor}>
              $0.17 USD (estudiantes / 3ra edad)
            </Text>
          </View>
          <View style={[styles.filaInfo, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Horario habitual:</Text>
            <Text style={styles.infoValor}>05:00 a 22:00</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  contenedor: { padding: 20, gap: 16 },
  header: { marginTop: 10, marginBottom: 6 },
  etiqueta: {
    fontSize: 12,
    fontWeight: "800",
    color: Colors.accent,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  titulo: { fontSize: 30, fontWeight: "800", color: Colors.primary },
  subtitulo: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 6,
    lineHeight: 21,
  },
  tarjeta: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  tarjetaPrincipal: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  iconCircleAccent: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  iconCircleDark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  tarjetaTituloBlanco: { fontSize: 18, fontWeight: "700", color: "#ffffff" },
  tarjetaDescBlanco: {
    fontSize: 14,
    color: "#D1D5DB",
    marginTop: 6,
    lineHeight: 20,
  },
  accionNaranja: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: "700",
    color: Colors.accent,
  },
  tarjetaTitulo: { fontSize: 18, fontWeight: "700", color: Colors.primary },
  tarjetaDesc: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 6,
    lineHeight: 20,
  },
  accionPrimaria: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },
  logoutBtn: {
    flexDirection: "row",
    marginTop: 4,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 14,
    backgroundColor: Colors.primary,
  },
  logoutText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  infoBox: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
  },
  infoTitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 12,
  },
  filaInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoLabel: { fontSize: 14, color: Colors.textMuted },
  infoValor: { fontSize: 14, fontWeight: "700", color: Colors.primary },
});