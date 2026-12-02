/**
 * Elimina de forma recursiva propiedades y elementos con valor `undefined`
 * antes de enviar documentos a Firestore (`setDoc` / `updateDoc`).
 *
 * Firestore rechaza cualquier campo con valor `undefined` lanzando
 * `Unsupported field value: undefined`, mientras que admite `null`,
 * primitivos, arrays y objetos planos limpios.
 * Conserva sin alterar instancias especiales como `FieldValue` (`deleteField()`) o `Date`.
 */
export function limpiarUndefined<T>(valor: T): T {
  if (Array.isArray(valor)) {
    return valor
      .filter((item) => item !== undefined)
      .map((item) => limpiarUndefined(item)) as unknown as T;
  }

  if (valor !== null && typeof valor === 'object') {
    const proto = Object.getPrototypeOf(valor);
    if (proto !== Object.prototype && proto !== null) {
      return valor;
    }

    const limpio: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valor)) {
      if (v !== undefined) {
        limpio[k] = limpiarUndefined(v);
      }
    }
    return limpio as T;
  }

  return valor;
}
