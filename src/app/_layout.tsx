import { Stack } from "expo-router";
import HeaderBack from "../components/header-back";
import { AuthProvider } from "../core/auth/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          header: ({ options, route }) => (
            <HeaderBack
              title={options.title || route.name.toUpperCase()}
              fallbackRoute="/"
            />
          ),
        }}
      >
        {/* Pantallas sin botón de retroceder */}
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />

        {/* Pantallas con botón de retroceder (Admin, Usuario y Estaciones) */}
        <Stack.Screen name="admin" options={{ title: "Panel Administrador" }} />
        <Stack.Screen name="explore" options={{ title: "Herramientas" }} />
        
      </Stack>
    </AuthProvider>
  );
}