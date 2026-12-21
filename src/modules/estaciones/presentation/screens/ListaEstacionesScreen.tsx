import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../../../constants/Colors";
import type { Estacion } from "../../domain/entities/Estacion";
import { ApiEstacionRepository } from "../../infrastructure/repositories/ApiEstacionRepository";

export function ListaEstacionesScreen() {
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [paradaSeleccionada, setParadaSeleccionada] = useState<Estacion | null>(
    null
  );

  const cargar = async () => {
    try {
      const repo = new ApiEstacionRepository();
      const datos = await repo.obtenerTodas();
      setEstaciones([...datos].sort((a, b) => a.orden - b.orden));
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <FlatList
        data={estaciones}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [
              styles.fila,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => {
              console.log("Tocaste:", item.nombre);
              setParadaSeleccionada(item);
            }}
          >
            <View style={styles.numeroCirculo}>
              <Text style={styles.numeroTexto}>{item.orden}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.coordenadas}>
                Parada #{item.orden} del corredor
              </Text>
            </View>

            <View
              style={[
                styles.badge,
                item.disponible ? styles.badgeVerde : styles.badgeRojo,
              ]}
            >
              <Text
                style={[
                  styles.badgeTexto,
                  item.disponible ? styles.textoVerde : styles.textoRojo,
                ]}
              >
                {item.disponible ? "● Disponible" : "● Cerrada"}
              </Text>
            </View>
          </Pressable>
        )}
      />

      {/* Modal tipo Bottom Sheet al tocar una parada */}
      <Modal
        visible={paradaSeleccionada !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setParadaSeleccionada(null)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setParadaSeleccionada(null)}
        >
          <Pressable style={styles.sheetContainer} onPress={() => {}}>
            <View style={styles.sheetHandle} />

            <Text style={styles.sheetEtiqueta}>Parada de transporte</Text>

            <View style={styles.sheetHeaderRow}>
              {/* Pin rojo con círculo ECO */}
              <View style={styles.pinIconoWrapper}>
                <Ionicons name="location" size={50} color="#E60012" />
                <View style={styles.ecoBadgePin}>
                  <Text style={styles.ecoBadgePinTexto}>ECO</Text>
                </View>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitulo}>
                  {paradaSeleccionada?.nombre}
                </Text>
                <View style={styles.ecoviaPill}>
                  <Text style={styles.ecoviaPillTexto}>ECOVIA</Text>
                </View>
              </View>
            </View>

            {/* Fila 1: Tipo de parada */}
            <View style={styles.sheetInfoRow}>
              <Ionicons name="shapes-outline" size={20} color="#B8C0CC" />
              <Text style={styles.sheetInfoTexto}>
                PARADA TRANSPORTE PUBLICO
              </Text>
            </View>

            {/* Fila 2: Horarios */}
            <View style={styles.sheetInfoRow}>
              <Ionicons name="time-outline" size={20} color="#B8C0CC" />
              <Text style={styles.sheetInfoTexto}>
                LUNES A VIERNES: 5:00 - 22:00 SABADO: 6:00 - 21:00 DOMINGO:
                6:00 - 20:00 *SUJETO A CAMBIOS POR FERIADOS Y EVENTOS
              </Text>
            </View>

            {/* Fila 3: Descripción */}
            <View style={styles.sheetInfoRow}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#B8C0CC"
              />
              <Text style={styles.sheetInfoTexto}>
                Paradas designadas para el transporte de pasajeros donde los
                vehículos se detienen para el ascenso y descenso de personas
              </Text>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  lista: { padding: 16, gap: 10 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  numeroCirculo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  numeroTexto: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  info: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: "800", color: Colors.primary },
  coordenadas: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeVerde: { backgroundColor: "#DCFCE7" },
  badgeRojo: { backgroundColor: "#FEE2E2" },
  badgeTexto: { fontSize: 12, fontWeight: "700" },
  textoVerde: { color: "#15803D" },
  textoRojo: { color: "#B91C1C" },

  // Estilos del Bottom Sheet oscuro
  sheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "flex-end",
  },
  sheetContainer: {
    backgroundColor: "#1B2130",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#6B7280",
    alignSelf: "center",
    marginBottom: 18,
  },
  sheetEtiqueta: {
    fontSize: 14,
    color: "#B8C0CC",
    marginBottom: 12,
  },
  sheetHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  pinIconoWrapper: {
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  ecoBadgePin: {
    position: "absolute",
    top: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  ecoBadgePinTexto: {
    color: "#E60012",
    fontSize: 7,
    fontWeight: "900",
  },
  sheetTitulo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  ecoviaPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(230, 0, 18, 0.18)",
    borderColor: "#7F1D1D",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  ecoviaPillTexto: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  sheetInfoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 16,
  },
  sheetInfoTexto: {
    flex: 1,
    color: "#D1D5DB",
    fontSize: 14,
    lineHeight: 21,
  },
});