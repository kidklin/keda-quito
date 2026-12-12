import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../core/auth/AuthContext';
import { InicioScreen } from '../modules/estaciones/presentation/screens/InicioScreen';

export default function Index() {
  const { token, cargandoAuth } = useAuth();

  if (cargandoAuth) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F9F9' }}>
        <ActivityIndicator size="large" color="#0F6B5B" />
      </View>
    );
  }

  if (!token) {
    return <Redirect href="/login" />;
  }

  // Tanto usuario como administrador entran a InicioScreen
  return <InicioScreen />;
}