import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/Colors';
import { perifericosService } from '../core/hardware/perifericosService';

export default function ExploreScreen() {
  // Permisos de cámara
  const [permisoCamara, solicitarPermisoCamara] = useCameraPermissions();
  const [escaneando, setEscaneando] = useState(false);
  const [ultimoCodigo, setUltimoCodigo] = useState<string | null>(null);

  // Sensor Acelerómetro
  const [aceleracion, setAceleracion] = useState({ x: 0, y: 0, z: 0 });
  const [sensorActivo, setSensorActivo] = useState(true);

  useEffect(() => {
    if (!sensorActivo) return;
    Accelerometer.setUpdateInterval(500);
    const suscripcion = Accelerometer.addListener((datos) => {
      setAceleracion(datos);
    });
    return () => suscripcion.remove();
  }, [sensorActivo]);

  const abrirEscaner = async () => {
    if (!permisoCamara?.granted) {
      const respuesta = await solicitarPermisoCamara();
      if (!respuesta.granted) {
        Alert.alert(
          'Permiso requerido',
          'Debes permitir el acceso a la cámara para escanear códigos QR de Ecovía.'
        );
        return;
      }
    }
    setUltimoCodigo(null);
    setEscaneando(true);
  };

  const handleCodigoEscaneado = async ({ data }: { data: string }) => {
    setEscaneando(false);
    setUltimoCodigo(data);
    await perifericosService.vibrarExito();
    Alert.alert('QR Validado', `Código de estación/unidad leído:\n${data}`);
  };

  const magnitud = Math.sqrt(
    aceleracion.x ** 2 + aceleracion.y ** 2 + aceleracion.z ** 2
  );
  const estadoMovimiento =
    magnitud > 1.35 ? 'En movimiento / Caminando' : 'En reposo / Esperando unidad';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Herramientas del Pasajero</Text>

      {/* SECCIÓN 1: ESCÁNER QR CON CÁMARA */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="qr-code-outline" size={22} color={Colors.accent} />
          </View>
          <Text style={styles.cardTitle}>Escáner QR de Parada / Unidad</Text>
        </View>

        <Text style={styles.cardDesc}>
          Valida el código QR ubicado en los andenes de la Ecovía.
        </Text>

        {escaneando ? (
          <View style={styles.cameraWrapper}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr', 'code128'] }}
              onBarcodeScanned={handleCodigoEscaneado}
            />
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => setEscaneando(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.btnText}>CERRAR CÁMARA</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.btnPrimary} onPress={abrirEscaner} activeOpacity={0.85}>
            <Ionicons name="scan-outline" size={18} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.btnText}>ESCANEAR CÓDIGO QR</Text>
          </TouchableOpacity>
        )}

        {ultimoCodigo && (
          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>Último QR validado:</Text>
            <Text style={styles.resultValue}>{ultimoCodigo}</Text>
          </View>
        )}
      </View>

      {/* SECCIÓN 2: SENSOR ACELERÓMETRO */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="walk-outline" size={22} color={Colors.accent} />
          </View>
          <Text style={styles.cardTitle}>Sensor de Movimiento</Text>
        </View>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: magnitud > 1.35 ? Colors.accent : Colors.success },
            ]}
          />
          <Text style={styles.statusBadge}>{estadoMovimiento}</Text>
        </View>

        <Text style={styles.coords}>
          X: {aceleracion.x.toFixed(2)}  |  Y: {aceleracion.y.toFixed(2)}  |  Z:{' '}
          {aceleracion.z.toFixed(2)}
        </Text>

        <TouchableOpacity
          style={styles.btnOutline}
          onPress={() => setSensorActivo(!sensorActivo)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={sensorActivo ? 'pause-circle-outline' : 'play-circle-outline'}
            size={18}
            color={Colors.primary}
            style={{ marginRight: 6 }}
          />
          <Text style={styles.btnOutlineText}>
            {sensorActivo ? 'Pausar Sensor' : 'Reanudar Sensor'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: Colors.background,
    flexGrow: 1,
  },
  header: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 16,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
    flex: 1,
  },
  cardDesc: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 16,
    lineHeight: 18,
  },
  cameraWrapper: {
    height: 260,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  camera: {
    flex: 1,
  },
  btnPrimary: {
    flexDirection: 'row',
    backgroundColor: Colors.accent,
    padding: 14,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    backgroundColor: Colors.primary,
    padding: 12,
    alignItems: 'center',
  },
  btnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.6,
  },
  resultBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: Colors.accentSoft,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
  },
  resultLabel: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '700',
  },
  resultValue: {
    fontSize: 14,
    color: Colors.textDark,
    marginTop: 2,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusBadge: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  coords: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 14,
  },
  btnOutline: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    padding: 12,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutlineText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
});