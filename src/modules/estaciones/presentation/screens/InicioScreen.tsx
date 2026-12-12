import { useRouter } from "expo-router";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
          <Text style={styles.tarjetaTituloBlanco}>🗺️ Mapa de Estaciones</Text>
          <Text style={styles.tarjetaDescBlanco}>
            Visualiza las paradas en el mapa y verifica si hay una Ecovía
            cerca.
          </Text>
          <Text style={styles.accionBlanco}>Abrir mapa →</Text>
        </TouchableOpacity>

        {/* Tarjeta 2: Ir a la Lista */}
        <TouchableOpacity
          style={styles.tarjeta}
          activeOpacity={0.85}
          onPress={() => router.push("/estaciones")}
        >
          <Text style={styles.tarjetaTitulo}>🚏 Lista de Paradas</Text>
          <Text style={styles.tarjetaDesc}>
            Revisa el orden completo de las estaciones y cuáles están
            disponibles.
          </Text>
          <Text style={styles.accionVerde}>Ver listado →</Text>
        </TouchableOpacity>

        {/* Tarjeta 3: Escáner QR y Sensores (Cámara + Acelerómetro) */}
        <TouchableOpacity
          style={styles.tarjeta}
          activeOpacity={0.85}
          onPress={() => router.push("/explore")}
        >
          <Text style={styles.tarjetaTitulo}>📷 Escáner QR y Sensores</Text>
          <Text style={styles.tarjetaDesc}>
            Escanea el código QR de la parada con la cámara o monitorea el
            movimiento de la unidad con el acelerómetro.
          </Text>
          <Text style={styles.accionVerde}>Abrir escáner y sensores →</Text>
        </TouchableOpacity>

        {/* Tarjeta 4: Panel de Administración (solo admins) */}
        {isAdmin && (
          <TouchableOpacity
            style={[
              styles.tarjeta,
              { borderWidth: 1.5, borderColor: "#0f766e" },
            ]}
            activeOpacity={0.85}
            onPress={() => router.push("/estaciones/admin")}
          >
            <Text style={styles.tarjetaTitulo}>⚙️ Panel de Administración</Text>
            <Text style={styles.tarjetaDesc}>
              Insertar nuevas paradas, eliminar estaciones y agregar unidades de
              Ecovía.
            </Text>
            <Text style={styles.accionVerde}>
              Gestionar paradas y unidades →
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={logout}
          style={{ marginTop: 8, alignItems: "center", padding: 10 }}
        >
          <Text style={{ color: "#b91c1c", fontWeight: "700" }}>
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
          <View style={styles.filaInfo}>
            <Text style={styles.infoLabel}>Horario habitual:</Text>
            <Text style={styles.infoValor}>05:00 a 22:00</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  contenedor: { padding: 20, gap: 16 },
  header: { marginTop: 10, marginBottom: 8 },
  etiqueta: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f766e",
    letterSpacing: 1,
    marginBottom: 4,
  },
  titulo: { fontSize: 30, fontWeight: "800", color: "#0f172a" },
  subtitulo: { fontSize: 15, color: "#475569", marginTop: 6, lineHeight: 22 },
  tarjeta: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  tarjetaPrincipal: {
    backgroundColor: "#0f766e",
    borderColor: "#0f766e",
  },
  tarjetaTituloBlanco: { fontSize: 19, fontWeight: "700", color: "#ffffff" },
  tarjetaDescBlanco: {
    fontSize: 14,
    color: "#ccfbf1",
    marginTop: 6,
    lineHeight: 20,
  },
  accionBlanco: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
  },
  tarjetaTitulo: { fontSize: 19, fontWeight: "700", color: "#0f172a" },
  tarjetaDesc: {
    fontSize: 14,
    color: "#475569",
    marginTop: 6,
    lineHeight: 20,
  },
  accionVerde: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: "700",
    color: "#0f766e",
  },
  infoBox: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginTop: 4,
  },
  infoTitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 12,
  },
  filaInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  infoLabel: { fontSize: 14, color: "#64748b" },
  infoValor: { fontSize: 14, fontWeight: "600", color: "#0f172a" },
});