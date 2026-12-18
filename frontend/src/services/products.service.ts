import { api } from "@/lib/api";
import { getCache, setCache } from "@/lib/cache";
import { isRetiredCategory } from "@/lib/product-media";
import type { Paginated, Producto } from "@/types";

const onSale = (p: Producto) => !isRetiredCategory(p.categoria?.nombre);

const CACHE_KEY_PRODUCTOS = "productos";
// v2: invalida las entradas antiguas que guardaban la respuesta sin desenvolver
const CACHE_KEY_PRODUCTO = (id: number | string) => `producto_v2_${id}`;
const TTL_PRODUCTOS = 30 * 60 * 1000;
const TTL_PRODUCTO = 60 * 60 * 1000;

export async function fetchProductPage(page: number, perPage = 100): Promise<Paginated<Producto>> {
  const { data } = await api.get<Paginated<Producto>>("/productos", {
    params: { page, per_page: perPage },
  });
  return data;
}

export async function fetchAllProducts(): Promise<Producto[]> {
  const cached = await getCache<Producto[]>(CACHE_KEY_PRODUCTOS, TTL_PRODUCTOS);
  if (cached) return cached.filter(onSale);

  const first = await fetchProductPage(1);
  const lastPage = first.meta?.last_page ?? 1;
  const all =
    lastPage <= 1
      ? first.data
      : [
          ...first.data,
          ...(
            await Promise.all(
              Array.from({ length: lastPage - 1 }, (_, i) => fetchProductPage(i + 2)),
            )
          ).flatMap((p) => p.data),
        ];

  await setCache(CACHE_KEY_PRODUCTOS, all);
  return all.filter(onSale);
}

export async function fetchProduct(id: number | string): Promise<Producto> {
  const cacheKey = CACHE_KEY_PRODUCTO(id);
  const cached = await getCache<Producto>(cacheKey, TTL_PRODUCTO);
  const producto: Producto =
    cached ??
    (await api.get<{ data?: Producto }>(`/productos/${id}`).then(({ data }) => data.data ?? (data as unknown as Producto)));
  if (!cached) await setCache(cacheKey, producto);
  // Un producto de una categoría retirada se trata como si no existiera.
  if (!onSale(producto)) throw new NotFoundError();
  return producto;
}

/** Producto que no existe o ya no se vende. */
export class NotFoundError extends Error {
  constructor() {
    super("Este producto ya no está a la venta.");
    this.name = "NotFoundError";
  }
}
