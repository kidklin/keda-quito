import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useAuth } from "../../../../core/auth/AuthContext";

interface Estacion {
  id: number;
  nombre: string;
  orden: number;
  latitud: number;
  longitud: number;
  disponible: boolean;
}

interface Unidad {
  id: number;
  numero_unidad: string;
  latitud: number;
  longitud: number;
  activa: boolean;
}

export function AdminPanelScreen() {
  const { token, isAdmin } = useAuth();
  const [tab, setTab] = useState<"paradas" | "unidades">("paradas");
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [cargando, setCargando] = useState(false);

  // Campos nueva parada
  const [nombre, setNombre] = useState("");
  const [orden, setOrden] = useState("");
  const [latParada, setLatParada] = useState("");
  const [lngParada, setLngParada] = useState("");
  const [disponible, setDisponible] = useState(true);

  // Campos nueva unidad
  const [numeroUnidad, setNumeroUnidad] = useState("");
  const [latUnidad, setLatUnidad] = useState("");
  const [lngUnidad, setLngUnidad] = useState("");
  const [activa, setActiva] = useState(true);

  const API_URL = process.env.EXPO_PUBLIC_API_URL;
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Token ${token}`,
  };

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const [resEst, resUni] = await Promise.all([
        fetch(`${API_URL}/estaciones/`, { headers }),
        fetch(`${API_URL}/unidades/`, { headers }),
      ]);
      if (resEst.ok) setEstaciones(await resEst.json());
      if (resUni.ok) setUnidades(await resUni.json());
    } catch {
      Alert.alert("Error", "No se pudieron cargar los datos");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      router.replace("/");
      return;
    }
    cargarDatos();
  }, [isAdmin]);

  const agregarParada = async () => {
    if (!nombre.trim() || !orden || !latParada || !lngParada) {
      Alert.alert("Campos incompletos", "Completa nombre, orden, latitud y longitud.");
      return;
    }
    try {
      const resp = await fetch(`${API_URL}/estaciones/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          nombre: nombre.trim(),
          orden: parseInt(orden, 10),
          latitud: parseFloat(latParada),
          longitud: parseFloat(lngParada),
          disponible,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        Alert.alert("Error al crear parada", JSON.stringify(err));
        return;
      }
      setNombre("");
      setOrden("");
      setLatParada("");
      setLngParada("");
      setDisponible(true);
      Alert.alert("Éxito", "Parada agregada correctamente");
      cargarDatos();
    } catch {
      Alert.alert("Error de red", "No se pudo conectar con el servidor");
    }
  };

  const eliminarParada = (id: number, nombreEstacion: string) => {
    Alert.alert("Eliminar parada", `¿Seguro que deseas eliminar "${nombreEstacion}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const resp = await fetch(`${API_URL}/estaciones/${id}/`, {
            method: "DELETE",
            headers,
          });
          if (resp.ok || resp.status === 204) {
            cargarDatos();
          } else {
            Alert.alert("Error", "No se pudo eliminar la parada");
          }
        },
      },
    ]);
  };

  const agregarUnidad = async () => {
    if (!numeroUnidad.trim() || !latUnidad || !lngUnidad) {
      Alert.alert("Campos incompletos", "Completa número de unidad, latitud y longitud.");
      return;
    }
    try {
      const resp = await fetch(`${API_URL}/unidades/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          numero_unidad: numeroUnidad.trim(),
          latitud: parseFloat(latUnidad),
          longitud: parseFloat(lngUnidad),
          activa,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        Alert.alert("Error al crear unidad", JSON.stringify(err));
        return;
      }
      setNumeroUnidad("");
      setLatUnidad("");
      setLngUnidad("");
      setActiva(true);
      Alert.alert("Éxito", "Unidad agregada correctamente");
      cargarDatos();
    } catch {
      Alert.alert("Error de red", "No se pudo conectar con el servidor");
    }
  };

  const eliminarUnidad = (id: number, num: string) => {
    Alert.alert("Eliminar unidad", `¿Eliminar la unidad "${num}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const resp = await fetch(`${API_URL}/unidades/${id}/`, {
            method: "DELETE",
            headers,
          });
          if (resp.ok || resp.status === 204) cargarDatos();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <TouchableOpacity onPress={() => router.back()} style={styles.volverBtn}>
        <Text style={styles.volverTexto}>← Volver al inicio</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Panel Administrador</Text>

      {/* Selector de pestañas */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === "paradas" && styles.tabActivo]}
          onPress={() => setTab("paradas")}
        >
          <Text style={[styles.tabTexto, tab === "paradas" && styles.tabTextoActivo]}>
            Paradas ({estaciones.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === "unidades" && styles.tabActivo]}
          onPress={() => setTab("unidades")}
        >
          <Text style={[styles.tabTexto, tab === "unidades" && styles.tabTextoActivo]}>
            Unidades ({unidades.length})
          </Text>
        </TouchableOpacity>
      </View>

      {tab === "paradas" ? (
        <>
          <View style={styles.card}>
            <Text style={styles.subtitulo}>+ Nueva Parada</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre (ej. Estación El Recreo)"
              value={nombre}
              onChangeText={setNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Orden en la ruta (ej. 15)"
              keyboardType="numeric"
              value={orden}
              onChangeText={setOrden}
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud (ej. -0.251234)"
              keyboardType="numbers-and-punctuation"
              value={latParada}
              onChangeText={setLatParada}
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud (ej. -78.521234)"
              keyboardType="numbers-and-punctuation"
              value={lngParada}
              onChangeText={setLngParada}
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Parada disponible</Text>
              <Switch value={disponible} onValueChange={setDisponible} />
            </View>
            <TouchableOpacity style={styles.btnGuardar} onPress={agregarParada}>
              <Text style={styles.btnGuardarTexto}>Guardar Parada</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.listaTitulo}>Paradas registradas</Text>
          {cargando ? (
            <ActivityIndicator color="#0f766e" />
          ) : (
            estaciones.map((est) => (
              <View key={est.id} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemNombre}>
                    #{est.orden} · {est.nombre}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {est.disponible ? "Disponible" : "No disponible"} ({est.latitud}, {est.longitud})
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.btnEliminar}
                  onPress={() => eliminarParada(est.id, est.nombre)}
                >
                  <Text style={styles.btnEliminarTexto}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.subtitulo}>+ Nueva Unidad Ecovía</Text>
            <TextInput
              style={styles.input}
              placeholder="Número de unidad (ej. ECO-104)"
              value={numeroUnidad}
              onChangeText={setNumeroUnidad}
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud inicial (ej. -0.229850)"
              keyboardType="numbers-and-punctuation"
              value={latUnidad}
              onChangeText={setLatUnidad}
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud inicial (ej. -78.512340)"
              keyboardType="numbers-and-punctuation"
              value={lngUnidad}
              onChangeText={setLngUnidad}
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Unidad activa en ruta</Text>
              <Switch value={activa} onValueChange={setActiva} />
            </View>
            <TouchableOpacity style={styles.btnGuardar} onPress={agregarUnidad}>
              <Text style={styles.btnGuardarTexto}>Guardar Unidad</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.listaTitulo}>Unidades registradas</Text>
          {unidades.map((u) => (
            <View key={u.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemNombre}>Unidad {u.numero_unidad}</Text>
                <Text style={styles.itemMeta}>
                  {u.activa ? "Activa" : "Inactiva"} ({u.latitud}, {u.longitud})
                </Text>
              </View>
              <TouchableOpacity
                style={styles.btnEliminar}
                onPress={() => eliminarUnidad(u.id, u.numero_unidad)}
              >
                <Text style={styles.btnEliminarTexto}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6f5", padding: 20, paddingTop: 50 },
  volverBtn: { marginBottom: 12 },
  volverTexto: { color: "#0f766e", fontWeight: "700", fontSize: 15 },
  titulo: { fontSize: 26, fontWeight: "800", color: "#111827", marginBottom: 16 },
  tabs: { flexDirection: "row", gap: 10, marginBottom: 16 },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
  },
  tabActivo: { backgroundColor: "#0f766e" },
  tabTexto: { fontWeight: "700", color: "#374151" },
  tabTextoActivo: { color: "#fff" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 16, marginBottom: 20, elevation: 2 },
  subtitulo: { fontSize: 17, fontWeight: "700", color: "#0f766e", marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 11,
    marginBottom: 10,
    backgroundColor: "#f9fafb",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },
  switchLabel: { fontSize: 15, color: "#374151", fontWeight: "600" },
  btnGuardar: {
    backgroundColor: "#0f766e",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  btnGuardarTexto: { color: "#fff", fontWeight: "700", fontSize: 15 },
  listaTitulo: { fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 },
  itemRow: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    elevation: 1,
  },
  itemNombre: { fontSize: 15, fontWeight: "700", color: "#111827" },
  itemMeta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  btnEliminar: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnEliminarTexto: { color: "#b91c1c", fontWeight: "700", fontSize: 13 },
});