import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronRight, Heart, Loader2, RotateCcw, SearchX, ShieldCheck, ShoppingBag } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import axios from "axios";
import { EmptyState, ErrorState, GRID } from "@/components/States";
import { NotFoundError } from "@/services/products.service";
import { DiscountTag, MaskedWords, QtyStepper, SHOP_ALL } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/ProductImage";
import { useCatalog, useProduct } from "@/hooks/useProducts";
import { useCartActions } from "@/hooks/useCart";
import { useWishlist, useWishlistActions } from "@/hooks/useWishlist";
import { useAuthStore } from "@/store/auth.store";
import { formatPrice } from "@/lib/format";
import { categoryLabel, specLine, formatSpec } from "@/lib/product-media";
import { savePendingIntent } from "@/lib/pending-intent";
import { getApiErrorMessage } from "@/lib/api";
import type { Producto } from "@/types";

export const Route = createFileRoute("/productos/$id")({
  head: () => ({
    meta: [
      { title: "Detalle de producto | TechUniverse" },
      {
        name: "description",
        content:
          "Precio final, descuento, stock, especificaciones técnicas y descripción completa del producto en TechUniverse.",
      },
      { property: "og:title", content: "Detalle de producto | TechUniverse" },
      {
        property: "og:description",
        content: "Ficha completa con especificaciones, stock y precio con descuento.",
      },
    ],
  }),
  component: DetalleProducto,
});

function DetalleProducto() {
  const { id } = Route.useParams();
  const { data: product, isLoading, isError, error, refetch } = useProduct(id);

  useEffect(() => {
    if (product) document.title = `${product.nombre} | TechUniverse`;
    else if (isError) document.title = "Producto no encontrado | TechUniverse";
  }, [product, isError]);

  if (isLoading) {
    return (
      <Layout>
        <DetailSkeleton />
      </Layout>
    );
  }

  if (isError || !product) {
    const retired = error instanceof NotFoundError;
    const missing = retired || (axios.isAxiosError(error) && error.response?.status === 404);
    return (
      <Layout>
        <div className="wrap py-16">
          {missing ? (
            <EmptyState
              icon={<SearchX />}
              title={retired ? "Este producto ya no está a la venta" : "No encontramos este producto"}
              description={
                retired
                  ? "Lo hemos retirado del catálogo. En la tienda tienes el resto de productos."
                  : "Puede que el enlace esté mal escrito o sea antiguo. Búscalo en la tienda por su nombre."
              }
              action={
                <Link to="/productos" search={SHOP_ALL} className={buttonClass("primary")}>
                  Ver la tienda
                </Link>
              }
            />
          ) : (
            <ErrorState
              title="No hemos podido cargar este producto"
              message={getApiErrorMessage(error, "Vuelve a intentarlo en unos segundos.")}
              onRetry={() => refetch()}
            />
          )}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Detail key={product.id} product={product} />
    </Layout>
  );
}

function Detail({ product }: { product: Producto }) {
  const navigate = useNavigate();
  const href = useRouterState({ select: (s) => s.location.href });
  const [cantidad, setCantidad] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { add: addCart } = useCartActions();
  const { add: addWish, remove: removeWish } = useWishlistActions();
  const { data: wishlist } = useWishlist();
  const isAuthenticated = Boolean(useAuthStore((s) => s.token));
  const wishlisted = (wishlist ?? []).some((p) => p.id === product.id);

  const hasDiscount = product.descuento > 0;
  const outOfStock = product.stock <= 0;
  const categoria = product.categoria?.nombre ?? "";
  const spec = specLine(product);
  const specs = product.especificaciones ?? [];

  useEffect(() => {
    if (!justAdded) return;
    const t = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(t);
  }, [justAdded]);

  // Sin sesión: se guarda lo que quería hacer y se completa al volver del login.
  const toLogin = (action: "cesta" | "favoritos") => {
    savePendingIntent({
      action,
      productId: product.id,
      productName: product.nombre,
      returnTo: href,
      cantidad: action === "cesta" ? cantidad : undefined,
    });
    navigate({ to: "/login" });
  };

  const handleAdd = () => {
    if (!isAuthenticated) return toLogin("cesta");
    addCart.mutate({ id: product.id, cantidad }, { onSuccess: () => setJustAdded(true) });
  };

  const handleWish = () => {
    if (!isAuthenticated) return toLogin("favoritos");
    if (wishlisted) removeWish.mutate(product.id);
    else addWish.mutate(product.id);
  };

  const stockText = outOfStock
    ? "Agotado"
    : product.stock <= 5
      ? `Quedan ${product.stock} unidades`
      : "En stock";

  return (
    <>
      <div className="wrap pt-8 md:pt-10">
        <nav aria-label="Estás en">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
            <li>
              <Link to="/productos" search={SHOP_ALL} className="link">
                Tienda
              </Link>
            </li>
            {categoria && (
              <>
                <ChevronRight className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                <li>
                  <Link to="/productos" search={{ ...SHOP_ALL, categoria }} className="link">
                    {categoryLabel(categoria)}
                  </Link>
                </li>
              </>
            )}
            <ChevronRight className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
            <li aria-current="page" className="line-clamp-1 text-ink">
              {product.nombre}
            </li>
          </ol>
        </nav>
      </div>

      <section className="wrap mt-4 grid gap-6 md:mt-8 md:gap-8 lg:grid-cols-12 lg:gap-12" aria-labelledby="producto-titulo">
        <div className="min-w-0 lg:col-span-7">
          <div className="relative aspect-[16/10] overflow-hidden rounded-frame bg-card ring-1 ring-line sm:aspect-square lg:sticky lg:top-[calc(var(--nav)+24px)]">
            <ProductImage
              product={product}
              alt={product.nombre}
              eager
              sizes="(min-width: 1024px) 760px, 100vw"
              pad="p-[9%]"
              iconClassName="size-16"
            />
          <button
            type="button"
            onClick={handleWish}
            disabled={addWish.isPending || removeWish.isPending}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? "Quitar de favoritos" : "Guardar en favoritos"}
            title={wishlisted ? "Quitar de favoritos" : "Guardar en favoritos"}
            className="press hm-heart absolute right-3 top-3 z-[2] inline-grid size-12 shrink-0 place-items-center rounded-pill bg-card text-ink ring-1 ring-line md:right-5 md:top-5 disabled:opacity-60 [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-card [&_svg]:size-5"
          >
            <Heart strokeWidth={1.5} className={`transition-transform duration-200 ${wishlisted ? "fill-current" : ""}`} />
          </button>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5 lg:pt-4">
          {categoria && <p className="text-label text-muted">{categoryLabel(categoria)}</p>}
          <h1 id="producto-titulo" className="mt-2 text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            <MaskedWords text={product.nombre} />
          </h1>
          {spec && <p className="enter-after mt-3 font-mono text-[0.875rem] text-muted">{spec}</p>}
          {specs.length === 0 && product.descripcion && <p className="enter-after mt-4 max-w-[48ch] text-lead text-muted">{product.descripcion}</p>}

          <div className="mt-6 rounded-frame bg-card p-5 ring-1 ring-line md:mt-8 md:p-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 num">
              <span className="font-mono text-price-xl font-medium">{formatPrice(product.precioDescuento)}</span>
              {hasDiscount && (
                <>
                  <span className="font-mono text-lg text-muted line-through">{formatPrice(product.precio)}</span>
                  <DiscountTag value={product.descuento} />
                </>
              )}
            </div>
            <p className="mt-2 text-sm text-muted">
              Precio final{hasDiscount ? `, ya con el descuento aplicado` : ""}
            </p>

            <p className={`mt-5 flex items-center gap-2 text-sm font-medium ${outOfStock ? "text-error" : "text-ink"}`}>
              <span
                aria-hidden="true"
                className={`size-2 rounded-pill ${outOfStock ? "bg-error" : product.stock <= 5 ? "bg-warning" : "bg-success"}`}
              />
              {stockText}
            </p>

            <div className="mt-6 flex items-center gap-3">
              {!outOfStock && (
                <QtyStepper
                  size="lg"
                  label="Cantidad"
                  value={cantidad}
                  onDec={() => setCantidad((c) => Math.max(1, c - 1))}
                  onInc={() => setCantidad((c) => Math.min(product.stock || 99, c + 1))}
                  decDisabled={cantidad <= 1}
                  incDisabled={cantidad >= (product.stock || 99)}
                />
              )}
              <button
                type="button"
                disabled={outOfStock || addCart.isPending}
                onClick={handleAdd}
                aria-label={isAuthenticated || outOfStock ? undefined : `Inicia sesión para añadir ${product.nombre} a la cesta`}
                className={buttonClass("primary", "lg", "min-w-0 flex-1")}
              >
                <span className="icon-swap" aria-hidden="true">
                  <span data-hidden={addCart.isPending || justAdded}>
                    <ShoppingBag strokeWidth={1.5} />
                  </span>
                  <span data-hidden={!addCart.isPending}>
                    <Loader2 strokeWidth={1.5} className="animate-spin" />
                  </span>
                  <span data-hidden={!justAdded || addCart.isPending}>
                    <Check strokeWidth={1.5} />
                  </span>
                </span>
                {outOfStock ? (
                  "Agotado"
                ) : (
                  // En móvil el botón comparte fila con la cantidad: basta con el verbo.
                  <span>
                    {justAdded ? "Añadido" : "Añadir"}
                    <span className="max-sm:sr-only"> a la cesta</span>
                  </span>
                )}
              </button>
            </div>
          </div>

          <ul className="mt-6 grid gap-3 text-sm">
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>
                Garantía oficial de 2 años.{" "}
                <Link to="/ayuda" hash="garantia" className="link text-muted">
                  Cómo funciona
                </Link>
              </span>
            </li>
            <li className="flex items-center gap-3">
              <RotateCcw className="size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>
                14 días para devolverlo.{" "}
                <Link to="/ayuda" hash="devoluciones" className="link text-muted">
                  Devoluciones
                </Link>
              </span>
            </li>
          </ul>
        </div>
      </section>

      {specs.length > 0 && (
        <section className="wrap mt-16 border-t border-line pt-14 md:mt-24 md:pt-20" aria-labelledby="ficha-titulo">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <h2 id="ficha-titulo" className="text-h1 lg:col-span-4">
              Ficha técnica
            </h2>
            <div className="lg:col-span-8">
              {product.descripcion && <p className="max-w-[62ch] text-lead text-ink">{product.descripcion}</p>}
              {specs.length > 0 && (
                <dl className="mt-10 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
                  {specs.map((s) => (
                    <div key={s.nombre} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                      <dt className="text-muted">{s.nombre}</dt>
                      <dd className="text-right font-medium">{formatSpec(s.valor)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>
      )}

      {categoria && <Related categoria={categoria} exclude={product.id} />}
    </>
  );
}

function Related({ categoria, exclude }: { categoria: string; exclude: number }) {
  const catalog = useCatalog({ categoria, orden: "novedad", page: 1, pageSize: 5 });
  const { data: wishlist } = useWishlist();
  const wishIds = new Set((wishlist ?? []).map((p) => p.id));
  const items = catalog.items.filter((p) => p.id !== exclude).slice(0, 4);
  if (items.length === 0) return null;

  return (
    <section className="wrap mt-16 border-t border-line pt-14 md:mt-24 md:pt-20" aria-labelledby="relacionados-titulo">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="relacionados-titulo" className="text-h1">
          Más {categoryLabel(categoria).toLowerCase()}
        </h2>
        <Link to="/productos" search={{ ...SHOP_ALL, categoria }} className="link inline-flex items-center gap-1 text-sm text-ink">
          Ver todo <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>
      <div className={`mt-8 ${GRID}`}>
        {items.map((p) => (
          <ProductCard key={p.id} product={p} wishlisted={wishIds.has(p.id)} sizes="(min-width: 1024px) 300px, 50vw" />
        ))}
      </div>
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div className="wrap pt-8 md:pt-10" aria-hidden="true">
      <div className="h-4 w-48 animate-pulse rounded-xs bg-surface" />
      <div className="mt-6 grid gap-8 md:mt-8 lg:grid-cols-12 lg:gap-12">
        <div className="aspect-square animate-pulse rounded-frame bg-card ring-1 ring-line lg:col-span-7" />
        <div className="lg:col-span-5 lg:pt-4">
          <div className="h-3 w-24 animate-pulse rounded-xs bg-surface" />
          <div className="mt-4 h-12 w-4/5 animate-pulse rounded-control bg-surface" />
          <div className="mt-3 h-4 w-3/5 animate-pulse rounded-xs bg-surface" />
          <div className="mt-8 h-64 animate-pulse rounded-frame bg-card ring-1 ring-line" />
        </div>
      </div>
      <p role="status" className="sr-only">
        Cargando producto…
      </p>
    </div>
  );
}
