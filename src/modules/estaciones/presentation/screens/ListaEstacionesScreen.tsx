import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View,
} from "react-native";
import type { Estacion } from "../../domain/entities/Estacion";
import { SupabaseEstacionRepository } from "../../infrastructure/repositories/SupabaseEstacionRepository";

export function ListaEstacionesScreen() {
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargar() {
      try {
        const repo = new SupabaseEstacionRepository();
        const datos = await repo.obtenerTodas();
        setEstaciones(datos);
      } catch (error) {
        console.error(error);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#0f766e" />
      </View>
    );
  }

  return (
    <FlatList
      data={estaciones}
      keyExtractor={(item) => item.id}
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
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centrado: { flex: 1, justifyContent: "center", alignItems: "center" },
  lista: { padding: 16, gap: 10, backgroundColor: "#f8fafc" },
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
});