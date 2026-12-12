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
      Alert.alert("Campos incompletos", "Llena nombre, orden, latitud y longitud.");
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
        <ActivityIndicator size="large" color="#0f766e" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      {/* Botón superior visible SOLO para el Administrador */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.botonAgregar}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.botonAgregarTexto}>+ Agregar nueva parada</Text>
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
                  {item.disponible ? "Disponible" : "Cerrada"}
                </Text>
              </View>

              {/* Botón eliminar visible SOLO para el Administrador */}
              {isAdmin && (
                <TouchableOpacity
                  onPress={() => handleEliminar(String(item.id), item.nombre)}
                >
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
              value={nombre}
              onChangeText={setNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Número de orden (ej. 1)"
              value={orden}
              onChangeText={setOrden}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud (ej. -0.3321)"
              value={latitud}
              onChangeText={setLatitud}
              keyboardType="numbers-and-punctuation"
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud (ej. -78.5482)"
              value={longitud}
              onChangeText={setLongitud}
              keyboardType="numbers-and-punctuation"
            />

            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#e2e8f0" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ fontWeight: "700", color: "#334155" }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#0f766e" }]}
                onPress={handleCrear}
              >
                <Text style={{ fontWeight: "700", color: "#ffffff" }}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  centrado: { flex: 1, justifyContent: "center", alignItems: "center" },
  lista: { padding: 16, gap: 10 },
  botonAgregar: {
    backgroundColor: "#0f766e",
    marginHorizontal: 16,
    marginTop: 14,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  botonAgregarTexto: { color: "#ffffff", fontWeight: "700", fontSize: 15 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  numeroCirculo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#0f766e",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  numeroTexto: { color: "#ffffff", fontWeight: "700", fontSize: 14 },
  info: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
  coordenadas: { fontSize: 12, color: "#64748b", marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeVerde: { backgroundColor: "#dcfce7" },
  badgeRojo: { backgroundColor: "#fee2e2" },
  badgeTexto: { fontSize: 12, fontWeight: "700" },
  textoVerde: { color: "#15803d" },
  textoRojo: { color: "#b91c1c" },
  eliminarTexto: { color: "#dc2626", fontSize: 12, fontWeight: "700" },
  modalFondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCaja: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  modalTitulo: { fontSize: 18, fontWeight: "700", color: "#0f172a", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
  },
  modalBotones: { flexDirection: "row", gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 10, alignItems: "center" },
});