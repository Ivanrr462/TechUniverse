import { useMemo } from "react";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchAllProducts, fetchProduct } from "@/services/products.service";
import { categoryLabel, getProductPhoto } from "@/lib/product-media";

/** Minúsculas y sin tildes: "Portátil" y "portatil" son la misma búsqueda. */
export function fold(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Marcas que el nombre del producto no dice ("iPhone 15" es de Apple). */
const BRAND_HINTS: [RegExp, string][] = [
  [/\b(iphone|ipad|macbook|imac|airpods|apple watch|mac mini|mac studio)\b/, "apple"],
  [/\bgalaxy\b/, "samsung"],
  [/\bpixel\b/, "google"],
  [/\b(playstation|ps5|dualsense)\b/, "sony"],
  [/\b(xbox|surface)\b/, "microsoft"],
];

/** Todo lo que se busca de un producto: nombre, descripción, categoría y valores de su ficha. */
const SEARCH_CACHE = new WeakMap<Producto, string>();
function searchText(p: Producto) {
  let text = SEARCH_CACHE.get(p);
  if (!text) {
    const specs = (p.especificaciones ?? []).map((s) => s.valor).join(" ");
    text = fold(`${p.nombre} ${p.descripcion ?? ""} ${p.categoria?.nombre ?? ""} ${categoryLabel(p.categoria?.nombre)} ${specs}`);
    for (const [re, brand] of BRAND_HINTS) if (re.test(text)) text += ` ${brand}`;
    SEARCH_CACHE.set(p, text);
  }
  return text;
}
import type { Producto, SortOption } from "@/types";

export const productsQueryOptions = queryOptions({
  queryKey: ["productos"],
  queryFn: fetchAllProducts,
  staleTime: 5 * 60 * 1000,
});

export const productQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["producto", id],
    queryFn: () => fetchProduct(id),
    staleTime: 5 * 60 * 1000,
  });

export function useProducts() {
  return useQuery(productsQueryOptions);
}

export function useProduct(id: string) {
  return useQuery(productQueryOptions(id));
}

export const PAGE_SIZE = 24;

interface CatalogParams {
  categoria?: string;
  buscar?: string;
  orden: SortOption;
  page: number;
  soloOfertas?: boolean;
  pageSize?: number;
}

function byOrder(orden: SortOption) {
  if (orden === "precio_asc") return (a: Producto, b: Producto) => a.precioDescuento - b.precioDescuento;
  if (orden === "precio_desc") return (a: Producto, b: Producto) => b.precioDescuento - a.precioDescuento;
  if (orden === "descuento") return (a: Producto, b: Producto) => b.descuento - a.descuento || b.precioDescuento - a.precioDescuento;
  return (a: Producto, b: Producto) => {
    const da = a.modificado ? Date.parse(a.modificado.replace(" ", "T")) : 0;
    const db = b.modificado ? Date.parse(b.modificado.replace(" ", "T")) : 0;
    if (db !== da) return db - da;
    return b.id - a.id;
  };
}

/** Ordena y deja al final los productos sin foto: la tienda abre siempre con producto real. */
export function sortProducts(items: Producto[], orden: SortOption) {
  const cmp = byOrder(orden);
  return [...items].sort((a, b) => {
    const pa = getProductPhoto(a) ? 0 : 1;
    const pb = getProductPhoto(b) ? 0 : 1;
    return pa - pb || cmp(a, b);
  });
}

export function useCatalog({
  categoria,
  buscar,
  orden,
  page,
  soloOfertas,
  pageSize = PAGE_SIZE,
}: CatalogParams) {
  const query = useProducts();

  const result = useMemo(() => {
    const all = query.data ?? [];
    const words = fold(buscar ?? "").split(/\s+/).filter(Boolean);
    const filtered = all.filter((p) => {
      if (categoria && p.categoria?.nombre !== categoria) return false;
      if (soloOfertas && !(p.descuento > 0)) return false;
      if (words.length) {
        const haystack = searchText(p);
        if (!words.every((w) => haystack.includes(w))) return false;
      }
      return true;
    });
    const sorted = sortProducts(filtered, orden);
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    return {
      items: sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
      total: sorted.length,
      totalPages,
      page: safePage,
      totalCatalog: all.length,
    };
  }, [query.data, categoria, buscar, orden, page, soloOfertas, pageSize]);

  return { ...query, ...result };
}
