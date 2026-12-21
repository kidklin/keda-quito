import { Stack } from "expo-router";
import { MapaEstacionesScreen } from "../../modules/estaciones/presentation/screens/MapaEstacionesScreen";

export default function MapaRoute() {
  return (
    <>
      <Stack.Screen options={{ title: "Mapa Ecovía" }} />
      <MapaEstacionesScreen />
    </>
  );
}