import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { perifericosService } from '../core/hardware/perifericosService';

export default function ExploreScreen() {
  const router = useRouter();
  const [permisoCamara, solicitarPermisoCamara] = useCameraPermissions();
  const [escaneado, setEscaneado] = useState(false);
  const [ultimoCodigo, setUltimoCodigo] = useState<string | null>(null);

  // Pide permiso automáticamente apenas entras a la pantalla
  useEffect(() => {
    if (permisoCamara && !permisoCamara.granted && permisoCamara.canAskAgain) {
      solicitarPermisoCamara();
    }
  }, [permisoCamara]);

  const handleCodigoEscaneado = async ({ data }: { data: string }) => {
    if (escaneado) return;
    setEscaneado(true);
    setUltimoCodigo(data);
    await perifericosService.vibrarExito();

    Alert.alert(
      'QR Validado',
      `Código de estación/unidad leído:\n${data}`,
      [
        {
          text: 'Escanear otro',
          onPress: () => setEscaneado(false),
        },
        {
          text: 'Listo',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />

      {/* ENCABEZADO AZUL MARINO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Escáner QR</Text>
      </View>

      {/* ESTADO 1: CARGANDO PERMISOS */}
      {!permisoCamara ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#FF9538" />
          <Text style={styles.infoText}>Iniciando cámara...</Text>
        </View>
      ) : !permisoCamara.granted ? (
        /* ESTADO 2: SIN PERMISO DE CÁMARA */
        <View style={styles.centerBox}>
          <View style={styles.iconCircle}>
            <Ionicons name="camera-outline" size={38} color="#FF9538" />
          </View>
          <Text style={styles.permTitle}>Acceso a la cámara</Text>
          <Text style={styles.infoText}>
            Necesitamos permiso para usar tu cámara y escanear los códigos QR de
            las paradas o unidades de Ecovía.
          </Text>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={solicitarPermisoCamara}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>PERMITIR CÁMARA</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* ESTADO 3: CÁMARA ACTIVA EN PANTALLA COMPLETA */
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'code128'] }}
            onBarcodeScanned={escaneado ? undefined : handleCodigoEscaneado}
          />

          {/* Marco visual de escaneo */}
          <View style={styles.overlay} pointerEvents="box-none">
            <Text style={styles.hintText}>
              Apunta al código QR de la parada o unidad
            </Text>

            <View style={styles.scanFrame} />

            {ultimoCodigo ? (
              <View style={styles.resultBox}>
                <Text style={styles.resultLabel}>Último QR validado:</Text>
                <Text style={styles.resultValue}>{ultimoCodigo}</Text>

                {escaneado && (
                  <TouchableOpacity
                    style={styles.btnReescanear}
                    onPress={() => setEscaneado(false)}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="scan-outline"
                      size={16}
                      color="#1A202C"
                      style={{ marginRight: 6 }}
                    />
                    <Text style={styles.btnReescanearText}>Escanear otro QR</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View style={styles.bottomSpacer} />
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#00224D',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00224D',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#12386B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  centerBox: {
    flex: 1,
    backgroundColor: '#F3F6FA',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFEAD5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  permTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#00224D',
  },
  infoText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  btnPrimary: {
    backgroundColor: '#FF9538',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 24,
  },
  btnText: {
    color: '#1A202C',
    fontWeight: '800',
    fontSize: 14,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  hintText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    backgroundColor: 'rgba(0, 34, 77, 0.78)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: '#FF9538',
    backgroundColor: 'transparent',
  },
  bottomSpacer: {
    height: 60,
  },
  resultBox: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9538',
  },
  resultLabel: {
    fontSize: 12,
    color: '#00224D',
    fontWeight: '700',
  },
  resultValue: {
    fontSize: 14,
    color: '#1E293B',
    marginTop: 2,
    fontWeight: '600',
  },
  btnReescanear: {
    marginTop: 10,
    backgroundColor: '#FF9538',
    borderRadius: 20,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnReescanearText: {
    color: '#1A202C',
    fontSize: 13,
    fontWeight: '800',
  },
});