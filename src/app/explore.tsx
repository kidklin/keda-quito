import { CameraView, useCameraPermissions } from 'expo-camera';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
        <Text style={styles.cardTitle}>Escáner QR de Parada / Unidad</Text>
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
            >
              <Text style={styles.btnText}>Cerrar Cámara</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.btnPrimary} onPress={abrirEscaner}>
            <Text style={styles.btnText}>Escanear Código QR</Text>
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
        <Text style={styles.cardTitle}>Sensor de Movimiento (Acelerómetro)</Text>
        <Text style={styles.statusBadge}>{estadoMovimiento}</Text>
        <Text style={styles.coords}>
          X: {aceleracion.x.toFixed(2)} | Y: {aceleracion.y.toFixed(2)} | Z:{' '}
          {aceleracion.z.toFixed(2)}
        </Text>

        <TouchableOpacity
          style={styles.btnOutline}
          onPress={() => setSensorActivo(!sensorActivo)}
        >
          <Text style={styles.btnOutlineText}>
            {sensorActivo ? 'Pausar Sensor' : 'Reanudar Sensor'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#F8FAFC', flexGrow: 1 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', marginBottom: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#1E3A8A', marginBottom: 6 },
  cardDesc: { fontSize: 13, color: '#64748B', marginBottom: 14 },
  cameraWrapper: { height: 260, borderRadius: 10, overflow: 'hidden', marginBottom: 10 },
  camera: { flex: 1 },
  btnPrimary: {
    backgroundColor: '#1D4ED8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnSecondary: {
    backgroundColor: '#DC2626',
    padding: 10,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: 'bold' },
  resultBox: {
    marginTop: 12,
    padding: 10,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
  },
  resultLabel: { fontSize: 12, color: '#1E40AF', fontWeight: '600' },
  resultValue: { fontSize: 14, color: '#0F172A', marginTop: 2 },
  statusBadge: {
    fontSize: 15,
    fontWeight: '600',
    color: '#047857',
    marginVertical: 6,
  },
  coords: { fontSize: 13, color: '#475569', marginBottom: 12 },
  btnOutline: {
    borderWidth: 1,
    borderColor: '#1D4ED8',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnOutlineText: { color: '#1D4ED8', fontWeight: '600' },
});