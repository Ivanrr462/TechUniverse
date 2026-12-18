import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { DiscountTag, PageHead, QtyStepper, SHOP_ALL } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/ProductImage";
import { EmptyState, ErrorState } from "@/components/States";
import { useCart, useCartActions } from "@/hooks/useCart";
import { formatPrice } from "@/lib/format";
import { getApiErrorMessage } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/carrito")({
  head: () => ({
    meta: [
      { title: "Tu cesta | TechUniverse" },
      {
        name: "description",
        content: "Revisa los productos de tu cesta, actualiza cantidades y finaliza tu compra.",
      },
      { property: "og:title", content: "Tu cesta | TechUniverse" },
      { property: "og:description", content: "Gestiona los productos de tu cesta TechUniverse." },
    ],
  }),
  component: CarritoPage,
});

function CarritoPage() {
  const { data: cart, isLoading, isError, error, refetch } = useCart();
  const { update, remove } = useCartActions();
  const items = cart?.productos ?? [];
  const units = cart?.cantidad_total ?? 0;
  const saved = items.reduce((sum, i) => sum + Math.max(0, (i.precio_unitario - i.precioDescuento) * i.cantidad), 0);

  return (
    <Layout>
      <PageHead
        title="Tu cesta"
        muted={items.length ? "Revisa lo que llevas" : undefined}
        aside={isLoading ? <p>Cargando…</p> : items.length ? <p>{units === 1 ? "1 artículo" : `${units} artículos`}</p> : undefined}
      />

      <div className="wrap pb-6">
        {isLoading ? (
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10" aria-hidden="true">
            <div className="grid gap-4 lg:col-span-8">
              {[0, 1].map((i) => (
                <div key={i} className="h-[152px] animate-pulse rounded-frame bg-card ring-1 ring-line" />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-frame bg-card ring-1 ring-line lg:col-span-4" />
          </div>
        ) : isError ? (
          <ErrorState title="No se ha podido cargar tu cesta" message={getApiErrorMessage(error)} onRetry={() => refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag />}
            title="Tu cesta está vacía"
            description="Añade productos desde la tienda con el botón + y aparecerán aquí."
            action={
              <Link to="/productos" search={SHOP_ALL} className={buttonClass("primary")}>
                Ir a la tienda
              </Link>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <ul className="grid content-start gap-4 lg:col-span-8">
              {items.map((item) => {
                const discounted = item.descuento > 0;
                return (
                  <li key={item.id} className="relative grid grid-cols-[88px_1fr] gap-4 rounded-frame bg-card p-4 ring-1 ring-line sm:grid-cols-[120px_1fr] sm:gap-6 sm:p-5">
                    <Link
                      to="/productos/$id"
                      params={{ id: String(item.id) }}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="group relative aspect-square overflow-hidden rounded-panel bg-card"
                    >
                      <ProductImage product={item} sizes="120px" pad="p-[8%]" iconClassName="size-6" className="[@media(hover:hover)]:group-hover:scale-[1.03]" />
                    </Link>
                    <div className="flex min-w-0 flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link to="/productos/$id" params={{ id: String(item.id) }} className="line-clamp-2 font-medium text-ink decoration-1 underline-offset-[3px] hover:underline">
                            {item.nombre}
                          </Link>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] text-muted num">
                            {formatPrice(item.precioDescuento)} / ud.
                            {discounted && <DiscountTag value={item.descuento} />}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Quitar ${item.nombre} de la cesta`}
                          title="Quitar de la cesta"
                          onClick={() => remove.mutate({ id: item.id, cantidad: item.cantidad, nombre: item.nombre })}
                          disabled={remove.isPending}
                          className="press -mr-2.5 -mt-2.5 inline-grid size-11 shrink-0 place-items-center rounded-pill text-muted disabled:opacity-50 [@media(hover:hover)]:hover:bg-surface [@media(hover:hover)]:hover:text-error"
                        >
                          <Trash2 className="size-[18px]" strokeWidth={1.5} />
                        </button>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                        <QtyStepper
                          label={`Cantidad de ${item.nombre}`}
                          value={item.cantidad}
                          pending={update.isPending && update.variables?.id === item.id}
                          decDisabled={update.isPending || item.cantidad <= 1}
                          incDisabled={update.isPending}
                          onDec={() => update.mutate({ id: item.id, cantidad: item.cantidad - 1 })}
                          onInc={() => update.mutate({ id: item.id, cantidad: item.cantidad + 1 })}
                        />
                        <span className="font-mono text-lg font-medium num">{formatPrice(item.subtotal)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside aria-labelledby="resumen-titulo" className="h-fit rounded-frame bg-card p-6 ring-1 ring-line md:p-7 lg:sticky lg:top-[calc(var(--nav)+24px)] lg:col-span-4">
              <h2 id="resumen-titulo" className="text-h3 font-medium">
                Resumen
              </h2>
              <dl className="mt-5 grid gap-3 text-[0.9375rem]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Artículos</dt>
                  <dd className="num">{units}</dd>
                </div>
                {saved > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Te ahorras</dt>
                    <dd className="font-mono num">−{formatPrice(saved)}</dd>
                  </div>
                )}
                <div className="mt-2 flex items-end justify-between gap-4 border-t border-line pt-5">
                  <dt className="text-muted">Total</dt>
                  <dd className="font-mono text-price-xl font-medium num">{formatPrice(cart?.precio_total)}</dd>
                </div>
              </dl>
              <p className="mt-2 text-sm text-muted">Precio final, con 2 años de garantía oficial</p>
              <button type="button" disabled aria-describedby="pago-nota" className={buttonClass("primary", "lg", "mt-7 w-full")}>
                Finalizar compra
              </button>
              <p id="pago-nota" className="mt-3 text-center text-sm text-muted">
                El pago online aún no está disponible.{" "}
                <Link to="/ayuda" hash="compra" className="link text-ink">
                  Más información
                </Link>
              </p>
              <Link to="/productos" search={SHOP_ALL} className="link mx-auto mt-5 block w-fit text-sm text-ink">
                Seguir comprando
              </Link>
            </aside>
          </div>
        )}
      </div>
    </Layout>
  );
}
