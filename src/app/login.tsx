import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../core/auth/AuthContext';
import { authStorage } from '../core/auth/authStorage';
import { perifericosService } from '../core/hardware/perifericosService';

const MAX_INTENTOS = 3;
const TIEMPO_BLOQUEO_SEGUNDOS = 60;

function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validarPassword(password: string, username: string): string | null {
  if (password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres.';
  }

  if (/^\d+$/.test(password)) {
    return 'La contraseña no puede ser solo números (ej. 12345678 o 87654321).';
  }

  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(password)) {
    return 'La contraseña debe incluir al menos una letra o palabra.';
  }

  if (!/\d/.test(password)) {
    return 'La contraseña debe incluir al menos un número.';
  }

  const comunes = [
    '12345678',
    '87654321',
    '123456789',
    '987654321',
    'password',
    'password1',
    'contraseña',
    'qwerty123',
  ];
  if (comunes.includes(password.toLowerCase())) {
    return 'Esa contraseña es muy común. Elige una más segura.';
  }

  if (username && password.toLowerCase() === username.toLowerCase()) {
    return 'La contraseña no puede ser igual a tu nombre de usuario.';
  }

  return null;
}

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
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
    if (bloqueadoHasta !== null && !esRegistro) return;

    const userLimpio = username.trim();
    const emailLimpio = email.trim().toLowerCase();

    if (esRegistro) {
      if (!userLimpio || !emailLimpio || !password) {
        Alert.alert(
          'Campos incompletos',
          'Por favor completa usuario, correo y contraseña.'
        );
        return;
      }

      if (!validarEmail(emailLimpio)) {
        Alert.alert(
          'Correo inválido',
          'Ingresa un correo electrónico válido (ej. usuario@gmail.com).'
        );
        return;
      }

      const errorPass = validarPassword(password, userLimpio);
      if (errorPass) {
        Alert.alert('Contraseña débil', errorPass);
        return;
      }
    } else if (!userLimpio || !password) {
      Alert.alert(
        'Campos incompletos',
        'Por favor ingresa tu usuario y contraseña.'
      );
      return;
    }

    const error = esRegistro
      ? await registrar(userLimpio, emailLimpio, password)
      : await login(userLimpio, password);

    if (error) {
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

    setIntentosFallidos(0);
    setBloqueadoHasta(null);

    await authStorage.guardarCredencialesBio(userLimpio, password);
    setUsuarioBio(userLimpio);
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

  const cambiarModo = () => {
    setEsRegistro((prev) => !prev);
    setPassword('');
    setVerPassword(false);
  };

  const estaBloqueado = bloqueadoHasta !== null && !esRegistro;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* CABECERA AZUL MARINO */}
        <View style={styles.headerBg}>
          <View style={styles.iconCircle}>
            <Ionicons name="bus" size={38} color="#FF9538" />
          </View>
          <Text style={styles.title}>KEDA QUITO</Text>
          <Text style={styles.subtitle}>Acceso al sistema Ecovía</Text>
        </View>

        {/* TARJETA BLANCA FLOTANTE */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {esRegistro ? 'Crear nueva cuenta' : 'Bienvenido de nuevo'}
          </Text>
          <Text style={styles.cardSubtitle}>
            {esRegistro
              ? 'Completa tus datos para registrarte'
              : 'Ingresa tus credenciales para continuar'}
          </Text>

          {/* Usuario */}
          <Text style={styles.label}>Usuario</Text>
          <View style={styles.inputGroup}>
            <Ionicons
              name="person-outline"
              size={18}
              color="#334155"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Ingresa tu usuario"
              placeholderTextColor="#94A3B8"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!estaBloqueado}
            />
          </View>

          {/* Correo (solo visible en modo registro) */}
          {esRegistro && (
            <>
              <Text style={styles.label}>Correo electrónico</Text>
              <View style={styles.inputGroup}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color="#334155"
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu correo"
                  placeholderTextColor="#94A3B8"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </>
          )}

          {/* Contraseña con botón de ojito */}
          <Text style={styles.label}>Contraseña</Text>
          <View style={styles.inputGroup}>
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color="#334155"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Ingresa tu contraseña"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!verPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!estaBloqueado}
            />
            <TouchableOpacity
              onPress={() => setVerPassword((prev) => !prev)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={verPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#475569"
              />
            </TouchableOpacity>
          </View>

          {esRegistro && (
            <Text style={styles.passwordHint}>
              Mínimo 8 caracteres, incluye letras y números.
            </Text>
          )}

          {/* Botón principal naranja */}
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

          {/* Botón de huella */}
          {!esRegistro && (
            <TouchableOpacity
              style={[styles.btnBio, estaBloqueado && styles.btnBloqueado]}
              onPress={handleLoginBiometrico}
              activeOpacity={0.8}
              disabled={estaBloqueado}
            >
              <Ionicons
                name="finger-print"
                size={20}
                color="#00224D"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.btnBioText}>
                {usuarioBio
                  ? `Ingresar con huella (${usuarioBio})`
                  : 'Ingresar con huella'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Enlace inferior */}
        <TouchableOpacity onPress={cambiarModo} style={styles.linkBtn}>
          <Text style={styles.link}>
            {esRegistro ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
            <Text style={styles.linkHighlight}>
              {esRegistro ? 'Inicia sesión' : 'Regístrate'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  headerBg: {
    backgroundColor: '#00224D',
    paddingTop: 64,
    paddingBottom: 68,
    alignItems: 'center',
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
  },
  iconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#12386B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 149, 56, 0.35)',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#CBD5E1',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 22,
    marginTop: -38,
    borderRadius: 24,
    padding: 22,
    shadowColor: '#00224D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    height: 50,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#0F172A',
    fontSize: 14.5,
  },
  passwordHint: {
    color: '#64748B',
    fontSize: 12,
    marginTop: -6,
    marginBottom: 12,
    paddingLeft: 2,
  },
  btnPrimary: {
    backgroundColor: '#FF9538',
    paddingVertical: 15,
    borderRadius: 28,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  btnBloqueado: {
    opacity: 0.45,
  },
  btnText: {
    color: '#1A202C',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.6,
  },
  btnBio: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 14,
    borderRadius: 28,
  },
  btnBioText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 13.5,
  },
  linkBtn: {
    marginTop: 24,
  },
  link: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 14,
  },
  linkHighlight: {
    color: '#D97706',
    fontWeight: '700',
  },
});