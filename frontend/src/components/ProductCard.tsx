import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, Heart, Loader2, Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { categoryLabel, specLine } from "@/lib/product-media";
import { savePendingIntent } from "@/lib/pending-intent";
import { useCartActions } from "@/hooks/useCart";
import { useWishlistActions } from "@/hooks/useWishlist";
import { useAuthStore } from "@/store/auth.store";
import { ProductImage } from "@/components/ui/ProductImage";
import type { Producto } from "@/types";

interface Props {
  product: Producto;
  wishlisted?: boolean;
  /** Versión de escaparate (home): solo foto, nombre y precio. */
  compact?: boolean;
  sizes?: string;
  eager?: boolean;
  /** Ocupa todo el alto de su fila (home): la foto crece para igualar al protagonista. */
  fill?: boolean;
  /** Aire alrededor del producto; cada categoría compensa la forma de sus fotos. */
  pad?: string;
  /** Compatibilidad con el uso anterior; ya no anima la entrada. */
  index?: number;
}

/** Línea técnica: solo especificaciones, para que las tarjetas se comparen dato a dato. El stock
 *  aparece únicamente cuando quedan pocas unidades, y entonces es un aviso. */
function metaLine(product: Producto) {
  const spec = specLine(product);
  if (spec) return spec;
  if (product.stock > 0 && product.stock <= 5) return `Últimas ${product.stock} unidades`;
  return null;
}

export function ProductCard({ product, wishlisted, compact = false, sizes, eager, fill = false, pad = "p-[11%]" }: Props) {
  const navigate = useNavigate();
  const href = useRouterState({ select: (s) => s.location.href });
  const { add: addCart } = useCartActions();
  const { add: addWish, remove: removeWish } = useWishlistActions();
  const isAuthenticated = Boolean(useAuthStore((s) => s.token));
  const [justAdded, setJustAdded] = useState(false);

  const hasDiscount = product.descuento > 0;
  const outOfStock = product.stock <= 0;
  const wishPending = addWish.isPending || removeWish.isPending;
  const meta = compact ? null : metaLine(product);

  useEffect(() => {
    if (!justAdded) return;
    const t = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(t);
  }, [justAdded]);

  // Sin sesión: se guarda lo que quería hacer y se completa al volver del login.
  const toLogin = (action: "cesta" | "favoritos") => {
    savePendingIntent({ action, productId: product.id, productName: product.nombre, returnTo: href });
    navigate({ to: "/login" });
  };

  const handleAddCart = () => {
    if (!isAuthenticated) return toLogin("cesta");
    addCart.mutate({ id: product.id }, { onSuccess: () => setJustAdded(true) });
  };

  const handleWishlist = () => {
    if (!isAuthenticated) return toLogin("favoritos");
    if (wishlisted) removeWish.mutate(product.id);
    else addWish.mutate(product.id);
  };

  const iconBtn =
    "press relative z-10 inline-grid size-11 shrink-0 place-items-center rounded-pill disabled:pointer-events-none [&_svg]:size-[18px]";

  return (
    <article className={`group relative flex flex-col ${fill ? "h-full" : ""}`}>
      <div
        className={`lift relative overflow-hidden rounded-frame bg-card ${
          fill ? "aspect-square md:aspect-auto md:min-h-[280px] md:flex-1" : "aspect-square"
        }`}
      >
        <ProductImage
          product={product}
          sizes={sizes}
          eager={eager}
          pad={pad}
          className="[@media(hover:hover)]:group-hover:scale-[1.02]"
        />
        {hasDiscount && !outOfStock && (
          <span className="tag-off absolute left-4 top-4 rounded-xs bg-highlight px-1.5 py-0.5 font-mono text-label font-medium text-highlight-ink num">−{product.descuento} %</span>
        )}
        {outOfStock && <span className="absolute left-4 top-4 text-label font-medium text-muted">Agotado</span>}
      </div>

      <div className={`mt-4 flex flex-col gap-1 ${fill ? "" : "flex-1"}`}>
        {!compact && <p className="text-label text-muted">{categoryLabel(product.categoria?.nombre)}</p>}
        <h3 className="text-base font-medium leading-snug">
          <Link
            to="/productos/$id"
            params={{ id: String(product.id) }}
            className="line-clamp-2 text-ink decoration-1 underline-offset-[3px] after:absolute after:inset-0 after:content-[''] group-hover:underline"
          >
            {product.nombre}
          </Link>
        </h3>
        {meta && <p className="line-clamp-1 font-mono text-[0.75rem] leading-5 text-muted">{meta}</p>}

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <p className="flex flex-wrap items-baseline gap-x-2 num">
            <span className="font-mono text-base font-medium text-ink">{formatPrice(product.precioDescuento)}</span>
            {hasDiscount && <span className="font-mono text-sm text-muted line-through">{formatPrice(product.precio)}</span>}
          </p>
          <button
            type="button"
            title={outOfStock ? "Agotado" : "Añadir a la cesta"}
            aria-label={
              outOfStock
                ? `${product.nombre} está agotado`
                : isAuthenticated
                  ? `Añadir ${product.nombre} a la cesta`
                  : `Inicia sesión para añadir ${product.nombre} a la cesta`
            }
            disabled={outOfStock || addCart.isPending}
            onClick={handleAddCart}
            className={`${iconBtn} border border-line-strong/60 text-ink hover:border-ink hover:bg-ink hover:text-card disabled:border-line disabled:text-muted`}
          >
            {addCart.isPending ? (
              <Loader2 strokeWidth={1.5} className="animate-spin" />
            ) : justAdded ? (
              <Check strokeWidth={1.5} className="text-success" />
            ) : (
              <Plus strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Después del nombre en el DOM (orden de tabulación), pero dibujado sobre la foto.
          Con ratón aparece al pasar por la tarjeta; en táctil y si está guardado, siempre. */}
      <button
        type="button"
        aria-label={wishlisted ? `Quitar ${product.nombre} de favoritos` : `Guardar ${product.nombre} en favoritos`}
        aria-pressed={Boolean(wishlisted)}
        disabled={wishPending}
        onClick={handleWishlist}
        className={`${iconBtn} absolute! right-3 top-3 text-ink hover:bg-surface ${
          wishlisted
            ? ""
            : "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
        }`}
      >
        <Heart strokeWidth={1.5} className={wishlisted ? "fill-ink text-ink" : ""} />
      </button>
    </article>
  );
}
