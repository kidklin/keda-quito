import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useAuth } from '../core/auth/AuthContext';
import { authStorage } from '../core/auth/authStorage';
import { perifericosService } from '../core/hardware/perifericosService';

const MAX_INTENTOS = 3;
const TIEMPO_BLOQUEO_SEGUNDOS = 60;

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [esRegistro, setEsRegistro] = useState(false);
  const [usuarioBio, setUsuarioBio] = useState<string | null>(null);

  // Estados para control de intentos y bloqueo temporal
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [bloqueadoHasta, setBloqueadoHasta] = useState<number | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);

  const { login, registrar } = useAuth();
  const router = useRouter();

  // Carga el último usuario guardado para mostrarlo en el botón de huella
  useEffect(() => {
    const cargarUsuarioBio = async () => {
      const { username: bioUser } = await authStorage.obtenerCredencialesBio();
      if (bioUser) {
        setUsuarioBio(bioUser);
      }
    };
    cargarUsuarioBio();
  }, []);

  // Contador regresivo mientras la cuenta esté bloqueada
  useEffect(() => {
    if (!bloqueadoHasta) return;

    const intervalo = setInterval(() => {
      const faltan = Math.max(0, Math.ceil((bloqueadoHasta - Date.now()) / 1000));
      setSegundosRestantes(faltan);

      if (faltan === 0) {
        setBloqueadoHasta(null);
        setIntentosFallidos(0);
        clearInterval(intervalo);
      }
    }, 1000);

    return () => clearInterval(intervalo);
  }, [bloqueadoHasta]);

  const activarBloqueo = () => {
    setBloqueadoHasta(Date.now() + TIEMPO_BLOQUEO_SEGUNDOS * 1000);
    setSegundosRestantes(TIEMPO_BLOQUEO_SEGUNDOS);
    Alert.alert(
      'Cuenta bloqueada temporalmente',
      `Has superado los ${MAX_INTENTOS} intentos permitidos. Por seguridad, espera ${TIEMPO_BLOQUEO_SEGUNDOS} segundos para volver a intentarlo.`
    );
  };

  const handleAuth = async () => {
    if (bloqueadoHasta !== null) return;

    const error = esRegistro
      ? await registrar(username, password)
      : await login(username, password);

    if (error) {
      // Si el backend (Django) devuelve error 429 o mensaje de demasiados intentos
      const esError429 =
        error.toLowerCase().includes('429') ||
        error.toLowerCase().includes('throttl') ||
        error.toLowerCase().includes('demasiados');

      if (!esRegistro) {
        if (esError429) {
          activarBloqueo();
          return;
        }

        const nuevosIntentos = intentosFallidos + 1;
        setIntentosFallidos(nuevosIntentos);

        if (nuevosIntentos >= MAX_INTENTOS) {
          activarBloqueo();
          return;
        }

        const restantes = MAX_INTENTOS - nuevosIntentos;
        Alert.alert(
          'Credenciales incorrectas',
          `${error}\nTe quedan ${restantes} ${restantes === 1 ? 'intento' : 'intentos'} antes del bloqueo temporal.`
        );
        return;
      }

      Alert.alert('Atención', error);
      return;
    }

    // Si inició sesión bien, reinicia los intentos
    setIntentosFallidos(0);
    setBloqueadoHasta(null);

    // Guarda credenciales cifradas en SecureStore para futuros accesos con huella
    await authStorage.guardarCredencialesBio(username, password);
    setUsuarioBio(username);
    await perifericosService.vibrarExito();
    router.replace('/');
  };

  const handleLoginBiometrico = async () => {
    if (bloqueadoHasta !== null) return;

    const { username: bioUser, password: bioPass } =
      await authStorage.obtenerCredencialesBio();

    if (!bioUser || !bioPass) {
      Alert.alert(
        'Sin huella vinculada',
        'Inicia sesión primero con usuario y contraseña para activar el acceso biométrico.'
      );
      return;
    }

    const autenticado = await perifericosService.autenticarConBiometria();
    if (!autenticado) return;

    const error = await login(bioUser, bioPass);
    if (error) {
      const nuevosIntentos = intentosFallidos + 1;
      setIntentosFallidos(nuevosIntentos);

      if (nuevosIntentos >= MAX_INTENTOS) {
        activarBloqueo();
        return;
      }

      Alert.alert('Error de sesión', error);
      return;
    }

    setIntentosFallidos(0);
    setBloqueadoHasta(null);
    await perifericosService.vibrarExito();
    router.replace('/');
  };

  const estaBloqueado = bloqueadoHasta !== null && !esRegistro;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.headerBox}>
        <View style={styles.iconCircle}>
          <Ionicons name="bus" size={40} color={Colors.accent} />
        </View>
        <Text style={styles.title}>KEDA QUITO</Text>
        <Text style={styles.subtitle}>
          {esRegistro ? 'Crear nueva cuenta' : 'Acceso al sistema Ecovía'}
        </Text>
      </View>

      <View style={styles.inputGroup}>
        <Ionicons name="person-outline" size={20} color={Colors.textMuted} style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Usuario"
          placeholderTextColor={Colors.textMuted}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          editable={!estaBloqueado}
        />
      </View>

      <View style={styles.inputGroup}>
        <Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor={Colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!estaBloqueado}
        />
      </View>

      <TouchableOpacity
        style={[styles.btnPrimary, estaBloqueado && styles.btnBloqueado]}
        onPress={handleAuth}
        activeOpacity={0.85}
        disabled={estaBloqueado}
      >
        <Text style={styles.btnText}>
          {esRegistro
            ? 'REGISTRARME'
            : estaBloqueado
            ? `BLOQUEADO (${segundosRestantes}s)`
            : 'INICIAR SESIÓN'}
        </Text>
      </TouchableOpacity>

      {!esRegistro && (
        <TouchableOpacity
          style={[styles.btnBio, estaBloqueado && styles.btnBloqueado]}
          onPress={handleLoginBiometrico}
          activeOpacity={0.8}
          disabled={estaBloqueado}
        >
          <Ionicons name="finger-print" size={20} color={Colors.accent} style={{ marginRight: 8 }} />
          <Text style={styles.btnBioText}>
            {usuarioBio
              ? `Ingresar con huella (${usuarioBio})`
              : 'Ingresar con huella'}
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => setEsRegistro(!esRegistro)} style={styles.linkBtn}>
        <Text style={styles.link}>
          {esRegistro ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
          <Text style={styles.linkHighlight}>
            {esRegistro ? 'Inicia sesión' : 'Regístrate'}
          </Text>
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 26,
    backgroundColor: Colors.primary,
  },
  headerBox: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(247, 148, 77, 0.35)',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#D1D5DB',
    marginTop: 6,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    height: 52,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  btnPrimary: {
    backgroundColor: Colors.accent,
    padding: 15,
    borderRadius: 26,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 14,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnBloqueado: {
    opacity: 0.45,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 1,
  },
  btnBio: {
    flexDirection: 'row',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.accent,
    padding: 14,
    borderRadius: 26,
    alignItems: 'center',
    marginBottom: 18,
  },
  btnBioText: {
    color: Colors.accent,
    fontWeight: '700',
    fontSize: 14,
  },
  linkBtn: {
    marginTop: 6,
  },
  link: {
    textAlign: 'center',
    color: '#D1D5DB',
    fontSize: 14,
  },
  linkHighlight: {
    color: Colors.accent,
    fontWeight: '700',
  },
});