import type { LucideIcon } from "lucide-react";
import {
  Camera,
  Cable,
  Gamepad2,
  Headphones,
  Laptop,
  Package,
  Smartphone,
  Tablet,
  Tv,
} from "lucide-react";
import photos from "@/data/product-photos.json";
import type { Producto } from "@/types";

interface MappedPhoto {
  /** Recorte sin fondo (WebP con transparencia) en /products; también existe en /products/480. */
  src: string;
  w: number;
  h: number;
  /** Imagen de un modelo o tipo parecido, no del exacto. Nunca en el hero ni en una promo. */
  standin?: boolean;
}

const PHOTO_MAP = photos as Record<string, MappedPhoto>;

export interface ProductPhoto {
  src: string;
  srcSet: string;
  w: number;
  h: number;
  standin: boolean;
}

/**
 * Recorte del producto: siempre el producto solo, sin fondo, para mostrarlo sobre el color de
 * la marca (DESIGN.md §7). Null solo si el catálogo de recortes no lo conoce.
 */
export function getProductPhoto(product: Pick<Producto, "id">): ProductPhoto | null {
  const mapped = PHOTO_MAP[String(product.id)];
  if (!mapped) return null;
  // La versión de /480 tiene el lado largo a 480 px: su ancho real sale de la proporción.
  const longSide = Math.max(mapped.w, mapped.h);
  const smallW = Math.round(mapped.w * Math.min(1, 480 / longSide));
  const srcSet =
    smallW < mapped.w
      ? `${mapped.src.replace("/products/", "/products/480/")} ${smallW}w, ${mapped.src} ${mapped.w}w`
      : `${mapped.src} ${mapped.w}w`;
  return {
    src: mapped.src,
    srcSet,
    w: mapped.w,
    h: mapped.h,
    standin: Boolean(mapped.standin),
  };
}

export function hasRealPhoto(product: Pick<Producto, "id">) {
  return getProductPhoto(product) !== null;
}

/** Recorte del modelo exacto: el único que puede ir en un lugar destacado. */
export function hasExactPhoto(product: Pick<Producto, "id">) {
  const photo = getProductPhoto(product);
  return Boolean(photo && !photo.standin);
}

/** Recorte exacto y con resolución para mostrarse grande. */
export function hasHeroPhoto(product: Pick<Producto, "id">) {
  const photo = getProductPhoto(product);
  return Boolean(photo && !photo.standin && Math.max(photo.w, photo.h) >= 600);
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  smartphones: Smartphone,
  portatiles: Laptop,
  tablets: Tablet,
  audio: Headphones,
  televisores: Tv,
  fotografia: Camera,
  accesorios: Cable,
  videojuegos: Gamepad2,
};

function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function categoryIcon(nombre?: string | null): LucideIcon {
  return (nombre && CATEGORY_ICONS[slug(nombre)]) || Package;
}

/** Nombres de categoría con sus tildes (la API los guarda sin ellas). */
const CATEGORY_LABELS: Record<string, string> = {
  portatiles: "Portátiles",
  fotografia: "Fotografía",
};

/** Categorías que ya no se venden: no aparecen en ninguna parte de la tienda. */
const RETIRED = new Set(["electrodomesticos"]);

export function isRetiredCategory(nombre?: string | null) {
  return Boolean(nombre && RETIRED.has(slug(nombre)));
}

export function categoryLabel(nombre?: string | null) {
  if (!nombre) return "";
  return CATEGORY_LABELS[slug(nombre)] ?? nombre;
}

/** Unidades separadas y coma decimal: "6.7 pulgadas" → "6,7 pulgadas", "12MP" → "12 MP". */
export function formatSpec(value: string) {
  return value
    .replace(/(\d)(GB|TB|MB|MP|Hz|W|mAh|mm|g)\b/g, "$1 $2")
    .replace(/(\d)\.(\d)/g, "$1,$2")
    .replace(/\s*\/\s*/g, " / ")
    .trim();
}

/** Versión corta para la línea técnica: "256GB/512GB" → "256 GB"; "6.7 pulgadas" → "6,7"". */
function tidySpec(value: string) {
  let v = formatSpec(value.split("/")[0]);
  v = v.replace(/(\d+(?:,\d+)?) pulgadas/, "$1\"");
  v = v.replace(/\s*\(.*?\)/, "");
  return v;
}

/** Línea técnica: los 2-3 datos que deciden la compra. */
export function specLine(product: Pick<Producto, "especificaciones">, max = 3) {
  const specs = product.especificaciones ?? [];
  if (specs.length === 0) return null;
  return specs
    .slice(0, max)
    .map((s) => tidySpec(s.valor))
    .filter(Boolean)
    .join(" · ");
}
