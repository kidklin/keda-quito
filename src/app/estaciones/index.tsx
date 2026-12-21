import { Stack } from "expo-router";
import { ListaEstacionesScreen } from "../../modules/estaciones/presentation/screens/ListaEstacionesScreen";

export default function EstacionesRoute() {
  return (
    <>
      <Stack.Screen options={{ title: "Lista de Paradas" }} />
      <ListaEstacionesScreen />
    </>
  );
}