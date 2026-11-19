export interface Estacion {
  id: string;
  nombre: string;       // Ej: "El Recreo", "Marín Central", "Río Coca,etc"
  orden: number;        // Posición de la parada en el corredor (1, 2, 3...)
  latitud: number;      // Para ubicarla en un mapa
  longitud: number;
  disponible: boolean;      // indica si está operativa o en mantenimiento
}