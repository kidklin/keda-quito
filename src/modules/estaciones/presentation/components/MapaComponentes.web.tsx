// Versión web de los componentes de mapa: react-native-maps no funciona en web,
// así que mostramos un aviso en lugar de romper la página.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const MapView = React.forwardRef<unknown, any>((props, _ref) => (
  <View style={[props.style, styles.contenedor]}>
    <Text style={styles.titulo}>Mapa disponible en la app móvil</Text>
    <Text style={styles.texto}>
      Abre la app en tu celular para ver el mapa y las unidades en tiempo real.
    </Text>
  </View>
));
MapView.displayName = 'MapViewWeb';

export type MapViewRef = any;

export const Marker = (_props: any) => null;
export const Callout = (_props: any) => null;
export const Polyline = (_props: any) => null;

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8EEF7',
    padding: 24,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '800',
    color: '#00224D',
    textAlign: 'center',
    marginBottom: 6,
  },
  texto: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
  },
});
