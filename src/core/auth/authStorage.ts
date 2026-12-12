import * as SecureStore from 'expo-secure-store';

export const authStorage = {
  async guardarSesion(token: string, username: string, isAdmin: boolean) {
    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('auth_user', username);
    await SecureStore.setItemAsync('auth_admin', String(isAdmin));
    // Bandera permanente para permitir huella aunque cierre sesión
    await SecureStore.setItemAsync('biometria_habilitada', 'true');
  },

  async guardarCredencialesBio(username: string, password: string) {
    await SecureStore.setItemAsync('bio_user', username);
    await SecureStore.setItemAsync('bio_pass', password);
  },

  async obtenerCredencialesBio() {
    const username = await SecureStore.getItemAsync('bio_user');
    const password = await SecureStore.getItemAsync('bio_pass');
    return { username, password };
  },

  async obtenerSesion() {
    const token = await SecureStore.getItemAsync('auth_token');
    const username = await SecureStore.getItemAsync('auth_user');
    const isAdmin = (await SecureStore.getItemAsync('auth_admin')) === 'true';
    return { token, username, isAdmin };
  },

  async limpiarSesion() {
    // Borra el token activo pero CONSERVA bio_user y bio_pass para la huella
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('auth_user');
    await SecureStore.deleteItemAsync('auth_admin');
  },
};