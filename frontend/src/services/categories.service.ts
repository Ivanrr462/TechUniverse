import { api } from "@/lib/api";
import { getCache, setCache } from "@/lib/cache";
import { isRetiredCategory } from "@/lib/product-media";
import type { Categoria } from "@/types";

const onSale = (c: Categoria) => !isRetiredCategory(c.nombre);

/** El mismo orden que las estanterías de la home, en toda la tienda. */
const ORDER = ["Smartphones", "Portatiles", "Tablets", "Audio", "Televisores", "Fotografia", "Videojuegos", "Accesorios"];
const rank = (c: Categoria) => {
  const i = ORDER.indexOf(c.nombre);
  return i === -1 ? ORDER.length : i;
};
const forShop = (list: Categoria[]) => list.filter(onSale).sort((a, b) => rank(a) - rank(b));

const CACHE_KEY = "categorias";
const TTL = 60 * 60 * 1000;

export async function fetchCategories(): Promise<Categoria[]> {
  const cached = await getCache<Categoria[]>(CACHE_KEY, TTL);
  if (cached) return forShop(cached);

  const { data } = await api.get<{ data: Categoria[] }>("/categoria");
  const result = data.data;
  await setCache(CACHE_KEY, result);
  return forShop(result);
}
