import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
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

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [esRegistro, setEsRegistro] = useState(false);
  const { login, registrar } = useAuth();
  const router = useRouter();

  const handleAuth = async () => {
    const error = esRegistro
      ? await registrar(username, password)
      : await login(username, password);

    if (error) {
      Alert.alert('Atención', error);
      return;
    }

    // Guarda credenciales cifradas en SecureStore para futuros accesos con huella
    await authStorage.guardarCredencialesBio(username, password);
    await perifericosService.vibrarExito();
    router.replace('/');
  };

  const handleLoginBiometrico = async () => {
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
      Alert.alert('Error de sesión', error);
      return;
    }

    await perifericosService.vibrarExito();
    router.replace('/');
  };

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
        />
      </View>

      <TouchableOpacity style={styles.btnPrimary} onPress={handleAuth} activeOpacity={0.85}>
        <Text style={styles.btnText}>
          {esRegistro ? 'REGISTRARME' : 'INICIAR SESIÓN'}
        </Text>
      </TouchableOpacity>

      {!esRegistro && (
        <TouchableOpacity style={styles.btnBio} onPress={handleLoginBiometrico} activeOpacity={0.8}>
          <Ionicons name="finger-print" size={20} color={Colors.accent} style={{ marginRight: 8 }} />
          <Text style={styles.btnBioText}>Ingresar con Huella / Rostro</Text>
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