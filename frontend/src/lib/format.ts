/**
 * Precio en euros con separador de miles también en cuatro cifras: 1.599,99 € (DESIGN.md §2).
 * Intl es-ES no agrupa los números de cuatro cifras salvo con useGrouping "always", que no
 * todos los navegadores admiten; en ese caso se inserta el punto a mano.
 */
function makeFormatter() {
  const options: Intl.NumberFormatOptions = { style: "currency", currency: "EUR" };
  try {
    const f = new Intl.NumberFormat("es-ES", {
      ...options,
      useGrouping: "always",
    } as unknown as Intl.NumberFormatOptions);
    if (f.format(1000).includes(".")) return f;
  } catch {
    // navegador sin useGrouping "always"
  }
  return new Intl.NumberFormat("es-ES", options);
}

export const currency = makeFormatter();

export function formatPrice(value: number | null | undefined) {
  const text = currency.format(Number(value ?? 0));
  // Respaldo: "1599,99 €" → "1.599,99 €"
  return text.replace(/^(-?)(\d{1,3})(\d{3}),/, "$1$2.$3,");
}
