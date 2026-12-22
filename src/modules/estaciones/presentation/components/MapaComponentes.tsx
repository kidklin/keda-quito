// Componentes de mapa para Android/iOS (usan react-native-maps de verdad).
// En web se usa automáticamente MapaComponentes.web.tsx.
import type { ComponentRef } from 'react';
import MapViewDefault, { Callout, Marker, Polyline } from 'react-native-maps';

export const MapView = MapViewDefault;
export type MapViewRef = ComponentRef<typeof MapViewDefault>;
export { Callout, Marker, Polyline };
