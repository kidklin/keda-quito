import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';
import { Alert, Share } from 'react-native';

// Configurar cómo se muestran las notificaciones en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const perifericosService = {
  // 1. BIOMETRÍA (Huella / FaceID)
  async autenticarConBiometria(): Promise<boolean> {
    const tieneHardware = await LocalAuthentication.hasHardwareAsync();
    const estaRegistrada = await LocalAuthentication.isEnrolledAsync();

    if (!tieneHardware || !estaRegistrada) {
      Alert.alert(
        'Biometría no disponible',
        'Este dispositivo no tiene huella o rostro configurado.'
      );
      return false;
    }

    const resultado = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Verifica tu identidad para ingresar a Keda Quito',
      fallbackLabel: 'Usar contraseña',
      cancelLabel: 'Cancelar',
    });

    return resultado.success;
  },

  // 2. VIBRACIÓN (Haptics)
  async vibrarExito() {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  async vibrarImpacto() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  // 3. NOTIFICACIONES LOCALES (con solicitud de permiso)
  async enviarNotificacionArribo(nombreEstacion: string) {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permiso denegado',
        'Activa las notificaciones en ajustes para recibir alertas de llegada.'
      );
      return;
    }

    await this.vibrarExito();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚌 Unidad Ecovía próxima',
        body: `Tu unidad está llegando a la estación ${nombreEstacion}.`,
        sound: true,
      },
      trigger: null, // Se dispara de inmediato
    });
  },

  // 4. COMPARTIR (Share nativo)
  async compartirEstacion(nombre: string, orden: number, lat: number, lng: number) {
    try {
      await this.vibrarImpacto();
      const mapaUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      await Share.share({
        message: `📍 Parada Ecovía #${orden}: ${nombre}\nUbicación en Quito: ${mapaUrl}`,
        title: `Parada ${nombre} - Keda Quito`,
      });
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir el menú para compartir.');
    }
  },
};