import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
    <View style={styles.container}>
      <Text style={styles.title}>Keda Quito</Text>
      <Text style={styles.subtitle}>
        {esRegistro ? 'Crear nueva cuenta' : 'Acceso al sistema Ecovía'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Usuario"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.btnPrimary} onPress={handleAuth}>
        <Text style={styles.btnText}>
          {esRegistro ? 'Registrarme' : 'Iniciar Sesión'}
        </Text>
      </TouchableOpacity>

      {!esRegistro && (
        <TouchableOpacity style={styles.btnBio} onPress={handleLoginBiometrico}>
          <Text style={styles.btnBioText}>Ingresar con Huella / Rostro</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => setEsRegistro(!esRegistro)}>
        <Text style={styles.link}>
          {esRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#1E3A8A' },
  subtitle: { fontSize: 15, textAlign: 'center', color: '#64748B', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  btnPrimary: {
    backgroundColor: '#1D4ED8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnBio: {
    borderWidth: 1.5,
    borderColor: '#1D4ED8',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  btnBioText: { color: '#1D4ED8', fontWeight: '600', fontSize: 15 },
  link: { textAlign: 'center', color: '#475569', marginTop: 8 },
});