import AsyncStorage from '@react-native-async-storage/async-storage';

export const saveSession = async (token: string, username: string, isAdmin: boolean) => {
  await AsyncStorage.multiSet([
    ['userToken', token],
    ['username', username],
    ['isAdmin', JSON.stringify(isAdmin)],
  ]);
};

export const getSession = async () => {
  const values = await AsyncStorage.multiGet(['userToken', 'username', 'isAdmin']);
  const token = values[0][1];
  const username = values[1][1];
  const isAdmin = values[2][1] ? JSON.parse(values[2][1]) : false;
  return { token, username, isAdmin };
};

export const clearSession = async () => {
  await AsyncStorage.multiRemove(['userToken', 'username', 'isAdmin']);
};