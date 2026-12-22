import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../core/auth/AuthContext';
import {
  DEFAULT_API_URL,
  getApiUrl,
  probarConexion,
  resetApiUrl,
  setApiUrl,
} from '../core/config/api';

export default function ConfiguracionScreen() {
  const router = useRouter();
  const { username, isAdmin } = useAuth();

  const [vibracion, setVibracion] = useState(true);

  // Configuración del servidor (se guarda en el dispositivo, sin reconstruir el APK)
  const [servidorActual, setServidorActual] = useState(DEFAULT_API_URL);
  const [servidorInput, setServidorInput] = useState('');
  const [mensajeServidor, setMensajeServidor] = useState<string | null>(null);
  const [mensajeOk, setMensajeOk] = useState(false);
  const [ocupadoServidor, setOcupadoServidor] = useState(false);

  useEffect(() => {
    getApiUrl().then((url) => {
      setServidorActual(url);
      setServidorInput(url);
    });
  }, []);

  const guardarServidor = async () => {
    setOcupadoServidor(true);
    setMensajeServidor(null);
    try {
      const url = await setApiUrl(servidorInput);
      setServidorActual(url);
      setServidorInput(url);
      setMensajeOk(true);
      setMensajeServidor('Servidor guardado. Ya puedes iniciar sesión.');
    } catch (e) {
      setMensajeOk(false);
      setMensajeServidor(e instanceof Error ? e.message : 'URL inválida.');
    } finally {
      setOcupadoServidor(false);
    }
  };

  const probarServidor = async () => {
    setOcupadoServidor(true);
    setMensajeServidor(null);
    const resultado = await probarConexion(servidorInput);
    setMensajeOk(resultado.ok);
    setMensajeServidor(resultado.mensaje);
    setOcupadoServidor(false);
  };

  const restablecerServidor = async () => {
    setOcupadoServidor(true);
    setMensajeServidor(null);
    const url = await resetApiUrl();
    setServidorActual(url);
    setServidorInput(url);
    setMensajeOk(true);
    setMensajeServidor('Se restauró el servidor predeterminado.');
    setOcupadoServidor(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Oculta la barra doble automática de Expo Router */}
      <Stack.Screen options={{ headerShown: false }} />

      {/* ENCABEZADO ÚNICO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* PERFIL (SOLO LECTURA) */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Mi cuenta</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Nombre de usuario</Text>
            <Text style={styles.value}>{username || 'Pasajero'}</Text>
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <Text style={styles.label}>Rol actual</Text>
            <Text style={[styles.badge, isAdmin && styles.badgeAdmin]}>
              {isAdmin ? 'Administrador' : 'Pasajero'}
            </Text>
          </View>
        </View>

        {/* PREFERENCIAS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferencias</Text>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <Text style={styles.label}>Vibración al escanear QR</Text>
            <Switch
              value={vibracion}
              onValueChange={setVibracion}
              trackColor={{ false: '#CBD5E1', true: '#FF9538' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* SERVIDOR */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Servidor</Text>
          <Text style={styles.helpText}>
            URL del backend al que se conecta la app. Se actualiza sola desde
            backend-url.json en GitHub; también puedes cambiarla aquí sin
            reinstalar la aplicación.
          </Text>

          <TextInput
            style={styles.input}
            value={servidorInput}
            onChangeText={setServidorInput}
            placeholder="https://tu-servidor.com/api"
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!ocupadoServidor}
          />

          {servidorActual !== servidorInput.trim() && servidorInput.trim() !== '' && (
            <Text style={styles.helpText}>
              Servidor actual: {servidorActual}
            </Text>
          )}

          <View style={styles.serverButtons}>
            <TouchableOpacity
              style={[styles.primaryBtn, ocupadoServidor && styles.btnDisabled]}
              onPress={guardarServidor}
              disabled={ocupadoServidor}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryBtnText}>Guardar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryBtn, ocupadoServidor && styles.btnDisabled]}
              onPress={probarServidor}
              disabled={ocupadoServidor}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryBtnText}>Probar conexión</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.resetBtn}
            onPress={restablecerServidor}
            disabled={ocupadoServidor}
            activeOpacity={0.8}
          >
            <Text style={styles.resetBtnText}>Restablecer predeterminado</Text>
          </TouchableOpacity>

          {ocupadoServidor && (
            <ActivityIndicator style={{ marginTop: 10 }} color="#00224D" />
          )}

          {mensajeServidor && (
            <Text
              style={[
                styles.serverMessage,
                { color: mensajeOk ? '#16A34A' : '#DC2626' },
              ]}
            >
              {mensajeServidor}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#00224D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#00224D',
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
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#F3F6FA',
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5EBF2',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#00224D',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  label: { fontSize: 14, color: '#475569' },
  value: { fontSize: 14, fontWeight: '700', color: '#00224D' },
  badge: {
    backgroundColor: '#EEF2F6',
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeAdmin: {
    backgroundColor: '#FFEAD5',
    color: '#C25900',
  },
  helpText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#00224D',
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  serverButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#FF9538',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#E8EEF7',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#00224D',
    fontSize: 14,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  resetBtn: {
    marginTop: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  resetBtnText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
  serverMessage: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '600',
  },
});