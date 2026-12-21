import { Stack } from "expo-router";
import { AdminPanelScreen } from "../../modules/estaciones/presentation/screens/AdminPanelScreen";

export default function AdminRoute() {
  return (
    <>
      <Stack.Screen options={{ title: "Gestionar" }} />
      <AdminPanelScreen />
    </>
  );
}