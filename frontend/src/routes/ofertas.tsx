import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Tag } from "lucide-react";
import { Layout } from "@/components/Layout";
import { DiscountTag, MaskedWords, SHOP_ALL } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { ProductCard } from "@/components/ProductCard";
import { Pagination } from "@/components/Pagination";
import { EmptyState, ErrorState, GRID, ProductGridSkeleton } from "@/components/States";
import { useCatalog, useProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";
import { getApiErrorMessage } from "@/lib/api";

export const Route = createFileRoute("/ofertas")({
  // La página va en la URL: volver atrás o recargar no te devuelve a la primera.
  validateSearch: (search: Record<string, unknown>): { page?: number } =>
    Number(search.page) > 1 ? { page: Number(search.page) } : {},
  head: () => ({
    meta: [
      { title: "Ofertas y descuentos | TechUniverse" },
      {
        name: "description",
        content:
          "Todos los productos rebajados de TechUniverse con su descuento aplicado: ahorra en tecnología de primeras marcas.",
      },
      { property: "og:title", content: "Ofertas y descuentos | TechUniverse" },
      {
        property: "og:description",
        content: "Descuentos activos en smartphones, portátiles, audio y más.",
      },
    ],
  }),
  component: Ofertas,
});

function Ofertas() {
  const page = Route.useSearch().page ?? 1;
  const navigate = Route.useNavigate();
  const setPage = (p: number) => navigate({ search: p > 1 ? { page: p } : {} });
  const catalog = useCatalog({ orden: "descuento", page, soloOfertas: true, pageSize: 12 });
  const { data: products } = useProducts();
  const max = (products ?? []).reduce((m, p) => Math.max(m, p.descuento), 0);
  const results = useRef<HTMLDivElement>(null);
  const { data: wishlist } = useWishlist();
  const wishIds = new Set((wishlist ?? []).map((p) => p.id));

  return (
    <Layout>
      <header className="wrap pt-8 md:pt-10">
        <div className="flex flex-col gap-6 rounded-frame bg-inv-bg p-7 text-inv-ink md:flex-row md:items-end md:justify-between md:p-12">
          <h1 className="text-display">
            <MaskedWords text="Ofertas." />{" "}
            <span className="text-inv-muted">
              <MaskedWords text="El descuento ya está en el precio." start={1} />
            </span>
          </h1>
          <p aria-live="polite" className="enter-after shrink-0 text-inv-muted md:max-w-[32ch] md:pb-2 md:text-right">
            {catalog.isLoading ? (
              "Buscando descuentos…"
            ) : (
              <>
                {catalog.total === 1 ? "1 producto rebajado" : `${catalog.total} productos rebajados`}
                {max > 0 && (
                  <>
                    , hasta un <DiscountTag value={max} className="text-sm" />
                  </>
                )}
              </>
            )}
          </p>
        </div>
      </header>

      <div ref={results} tabIndex={-1} className="wrap pb-6 pt-10 outline-none md:pt-14">
        <h2 className="sr-only">Productos rebajados</h2>
        {catalog.isLoading ? (
          <ProductGridSkeleton count={12} />
        ) : catalog.isError ? (
          <ErrorState message={getApiErrorMessage(catalog.error)} onRetry={() => catalog.refetch()} />
        ) : catalog.items.length === 0 ? (
          <EmptyState
            icon={<Tag />}
            title="No hay ofertas ahora mismo"
            description="Cuando rebajemos un producto aparecerá aquí con el descuento ya aplicado."
            action={
              <Link to="/productos" search={SHOP_ALL} className={buttonClass("secondary")}>
                Ver toda la tienda
              </Link>
            }
          />
        ) : (
          <>
            <div className={GRID}>
              {catalog.items.map((p, i) => (
                <ProductCard key={p.id} product={p} wishlisted={wishIds.has(p.id)} eager={i < 4} sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw" />
              ))}
            </div>
            <Pagination
              page={catalog.page}
              totalPages={catalog.totalPages}
              onChange={(p) => {
                setPage(p);
                const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
                results.current?.focus({ preventScroll: true });
              }}
            />
          </>
        )}
      </div>
    </Layout>
  );
}
