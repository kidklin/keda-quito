import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../core/auth/AuthContext';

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

    // Al ir a '/', index.tsx revisará isAdmin y te llevará a /admin o a InicioScreen
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>CORREDOR ORIENTAL · QUITO</Text>
      <Text style={styles.title}>Ecovía en Vivo</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre de usuario"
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

      <TouchableOpacity style={styles.button} onPress={handleAuth}>
        <Text style={styles.buttonText}>
          {esRegistro ? 'Crear cuenta' : 'Iniciar sesión'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setEsRegistro(!esRegistro)} style={styles.switchBtn}>
        <Text style={styles.switchText}>
          {esRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F7F9F9' },
  subtitle: { fontSize: 12, fontWeight: '700', color: '#0F6B5B', textAlign: 'center', letterSpacing: 1 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111827', marginBottom: 32, textAlign: 'center' },
  input: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  button: { backgroundColor: '#0F6B5B', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  switchBtn: { marginTop: 20, alignItems: 'center' },
  switchText: { color: '#0F6B5B', fontWeight: '600' },
});