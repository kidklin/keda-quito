import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "../../../../constants/Colors";
import { useAuth } from "../../../../core/auth/AuthContext";
import type { Estacion } from "../../domain/entities/Estacion";
import { ApiEstacionRepository } from "../../infrastructure/repositories/ApiEstacionRepository";

export function ListaEstacionesScreen() {
  const { isAdmin } = useAuth();
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [cargando, setCargando] = useState(true);

  // Estados para el formulario de nueva parada (solo admin)
  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState("");
  const [orden, setOrden] = useState("");
  const [latitud, setLatitud] = useState("");
  const [longitud, setLongitud] = useState("");

  const cargar = async () => {
    try {
      const repo = new ApiEstacionRepository();
      const datos = await repo.obtenerTodas();
      setEstaciones(datos);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrear = async () => {
    if (!nombre || !orden || !latitud || !longitud) {
      Alert.alert(
        "Campos incompletos",
        "Llena nombre, orden, latitud y longitud."
      );
      return;
    }

    try {
      const repo = new ApiEstacionRepository();
      await repo.crear({
        nombre,
        orden: Number(orden),
        latitud: parseFloat(latitud),
        longitud: parseFloat(longitud),
        disponible: true,
      });
      setModalVisible(false);
      setNombre("");
      setOrden("");
      setLatitud("");
      setLongitud("");
      cargar(); // Recarga la lista
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar la parada.");
    }
  };

  const handleEliminar = (id: string, nombreEstacion: string) => {
    Alert.alert(
      "Eliminar parada",
      `¿Seguro que deseas eliminar "${nombreEstacion}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const repo = new ApiEstacionRepository();
              await repo.eliminar(id);
              cargar(); // Recarga la lista
            } catch (e) {
              Alert.alert("Error", "No se pudo eliminar la parada.");
            }
          },
        },
      ]
    );
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* Botón superior visible SOLO para el Administrador */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.botonAgregar}
          activeOpacity={0.85}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons
            name="add-circle-outline"
            size={20}
            color="#FFFFFF"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.botonAgregarTexto}>Agregar nueva parada</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={estaciones}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <View style={styles.fila}>
            <View style={styles.numeroCirculo}>
              <Text style={styles.numeroTexto}>{item.orden}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.coordenadas}>
                Parada #{item.orden} del corredor
              </Text>
            </View>

            <View style={{ alignItems: "flex-end", gap: 6 }}>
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

              {/* Botón eliminar visible SOLO para el Administrador */}
              {isAdmin && (
                <TouchableOpacity
                  style={styles.btnEliminar}
                  onPress={() => handleEliminar(String(item.id), item.nombre)}
                >
                  <Ionicons name="trash-outline" size={14} color="#B91C1C" />
                  <Text style={styles.eliminarTexto}>Eliminar</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />

      {/* Modal para crear nueva parada */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalFondo}>
          <View style={styles.modalCaja}>
            <Text style={styles.modalTitulo}>Nueva Parada Ecovía</Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre (ej. Guamaní)"
              placeholderTextColor={Colors.textMuted}
              value={nombre}
              onChangeText={setNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Número de orden (ej. 1)"
              placeholderTextColor={Colors.textMuted}
              value={orden}
              onChangeText={setOrden}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud (ej. -0.3321)"
              placeholderTextColor={Colors.textMuted}
              value={latitud}
              onChangeText={setLatitud}
              keyboardType="numbers-and-punctuation"
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud (ej. -78.5482)"
              placeholderTextColor={Colors.textMuted}
              value={longitud}
              onChangeText={setLongitud}
              keyboardType="numbers-and-punctuation"
            />

            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: Colors.background }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ fontWeight: "700", color: Colors.primary }}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: Colors.accent }]}
                onPress={handleCrear}
              >
                <Text style={{ fontWeight: "800", color: "#FFFFFF" }}>
                  Guardar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
  botonAgregar: {
    flexDirection: "row",
    backgroundColor: Colors.accent,
    marginHorizontal: 16,
    marginTop: 14,
    padding: 14,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  botonAgregarTexto: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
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
  btnEliminar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  eliminarTexto: { color: "#B91C1C", fontSize: 11, fontWeight: "700" },
  modalFondo: {
    flex: 1,
    backgroundColor: "rgba(39, 38, 61, 0.65)",
    justifyContent: "center",
    padding: 20,
  },
  modalCaja: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    backgroundColor: Colors.background,
    color: Colors.textDark,
  },
  modalBotones: { flexDirection: "row", gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, padding: 13, borderRadius: 24, alignItems: "center" },
});