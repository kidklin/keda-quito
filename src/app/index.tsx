import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Colors } from '../constants/Colors';
import { useAuth } from '../core/auth/AuthContext';
import { InicioScreen } from '../modules/estaciones/presentation/screens/InicioScreen';

export default function Index() {
  const { token, cargandoAuth } = useAuth();

  if (cargandoAuth) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: Colors.primary,
        }}
      >
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  if (!token) {
    return <Redirect href="/login" />;
  }

  // Tanto usuario como administrador entran a InicioScreen
  return <InicioScreen />;
}