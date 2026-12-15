import { useCallback, useState } from "react";
import { categoryIcon, getProductPhoto } from "@/lib/product-media";
import type { Producto } from "@/types";

interface Props {
  product: Pick<Producto, "id"> & { categoria?: Producto["categoria"] | null };
  /** Ancho aproximado en el layout, para que el navegador elija entre 480 y 900 px. */
  sizes?: string;
  eager?: boolean;
  className?: string;
  /** Texto alternativo; vacío cuando el nombre ya está al lado. */
  alt?: string;
  /** Aire alrededor del producto dentro de su marco. */
  pad?: string;
  /** Tamaño del icono de respaldo. */
  iconClassName?: string;
}

/**
 * El producto recortado, sin fondo, centrado sobre el color del marco que lo contiene
 * (DESIGN.md §7). Si el recorte falla al cargar, el icono de su categoría.
 */
export function ProductImage({
  product,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  eager,
  className = "",
  alt = "",
  pad = "p-[12%]",
  iconClassName = "size-8",
}: Props) {
  const photo = getProductPhoto(product);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // Si la foto ya estaba en caché, puede haber cargado antes de que React escuche el evento.
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);
  const Icon = categoryIcon(product.categoria?.nombre);

  if (!photo || failed) {
    return (
      <span className="absolute inset-0 grid place-items-center text-muted">
        <Icon className={iconClassName} strokeWidth={1.25} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      ref={imgRef}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      data-loaded={loaded}
      className={`product-img absolute inset-0 size-full object-contain ${pad} ${className}`}
    />
  );
}
