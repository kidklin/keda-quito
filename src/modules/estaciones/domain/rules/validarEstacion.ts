import type { Estacion } from "../entities/Estacion";

export type DatosEstacion = Omit<Estacion, "id">;
export type ErroresEstacion = Partial<Record<keyof DatosEstacion, string>>;

export function validarEstacion(datos: DatosEstacion): ErroresEstacion {
  const errores: ErroresEstacion = {};

  if (datos.nombre.trim().length < 3) {
    errores.nombre = "El nombre de la estación debe tener al menos 3 caracteres.";
  }
  if (datos.orden <= 0) {
    errores.orden = "El número de orden en el corredor debe ser mayor a 0.";
  }

  return errores;
}

export function limpiarDatosEstacion(datos: DatosEstacion): DatosEstacion {
  return {
    ...datos,
    nombre: datos.nombre.trim(),
  };
}