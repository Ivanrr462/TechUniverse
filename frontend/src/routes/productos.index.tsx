import { useEffect, useRef, useState } from "react";
import { categoryLabel } from "@/lib/product-media";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Layout } from "@/components/Layout";
import { PageHead } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { ProductCard } from "@/components/ProductCard";
import { Pagination } from "@/components/Pagination";
import { EmptyState, ErrorState, GRID, ProductGridSkeleton } from "@/components/States";
import { useCatalog } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useWishlist } from "@/hooks/useWishlist";
import { getApiErrorMessage } from "@/lib/api";
import type { SortOption } from "@/types";

interface CatalogSearch {
  categoria: string;
  buscar: string;
  orden: SortOption;
  page: number;
}

const ORDENES: { value: SortOption; label: string }[] = [
  { value: "novedad", label: "Novedades" },
  { value: "precio_asc", label: "Precio: menor a mayor" },
  { value: "precio_desc", label: "Precio: mayor a menor" },
  { value: "descuento", label: "Mayor descuento" },
];

export const Route = createFileRoute("/productos/")({
  validateSearch: (search: Record<string, unknown>): CatalogSearch => ({
    categoria: typeof search.categoria === "string" ? search.categoria : "",
    buscar: typeof search.buscar === "string" ? search.buscar : "",
    orden: ORDENES.some((o) => o.value === search.orden)
      ? (search.orden as SortOption)
      : "novedad",
    page: Number(search.page) > 0 ? Number(search.page) : 1,
  }),
  head: () => ({
    meta: [
      { title: "Catálogo de productos | TechUniverse" },
      {
        name: "description",
        content:
          "Todo el catálogo de TechUniverse: filtra por categoría, ordena por precio, novedad o descuento y mira el precio final de cada producto.",
      },
      { property: "og:title", content: "Catálogo de productos | TechUniverse" },
      {
        property: "og:description",
        content: "Filtra, ordena y descubre cientos de productos tecnológicos.",
      },
    ],
  }),
  component: Catalogo,
});

function Catalogo() {
  const { categoria, buscar, orden, page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const categoriesQuery = useCategories();
  const { data: wishlist } = useWishlist();
  const wishIds = new Set((wishlist ?? []).map((p) => p.id));

  const catalog = useCatalog({ categoria, buscar, orden, page });

  const current: CatalogSearch = { categoria, buscar, orden, page };
  const update = (patch: Partial<CatalogSearch>) =>
    navigate({ to: "/productos", search: { ...current, page: 1, ...patch } });

  // La búsqueda se escribe en local y se lleva a la URL 250 ms después de la última tecla.
  const [text, setText] = useState(buscar);
  useEffect(() => setText(buscar), [buscar]);
  useEffect(() => {
    if (text === buscar) return;
    const t = window.setTimeout(() => update({ buscar: text }), 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const results = useRef<HTMLDivElement>(null);
  const query = buscar.trim();
  const title = query
    ? categoria
      ? `«${query}» en ${categoryLabel(categoria)}`
      : `Resultados para «${query}»`
    : categoria
      ? categoryLabel(categoria)
      : "Toda la tienda";
  const muted = query || categoria ? undefined : "Por categoría, precio o novedad";
  const count = catalog.isLoading
    ? "Cargando productos…"
    : catalog.total === 1
      ? "1 producto"
      : `${catalog.total} productos`;
  const categories = categoriesQuery.data ?? [];

  return (
    <Layout>
      <PageHead title={title} muted={muted} aside={<p>{count}</p>} animate={!query} />

      <div className="wrap">
        <div className="flex flex-col gap-4 border-b border-line pb-6 xl:flex-row xl:items-center xl:justify-between">
          <ul
            aria-label="Categorías"
            className="-mx-[var(--gut)] flex gap-2 overflow-x-auto px-[var(--gut)] pb-1 [scrollbar-width:none] xl:mx-0 xl:px-0 xl:pb-0 xl:pr-10 xl:[mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)]"
          >
            <li className="shrink-0">
              <button type="button" className="chip" aria-pressed={categoria === ""} onClick={() => update({ categoria: "" })}>
                Todo
              </button>
            </li>
            {categories.map((c) => (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={categoria === c.nombre}
                  onClick={() => update({ categoria: categoria === c.nombre ? "" : c.nombre })}
                >
                  {categoryLabel(c.nombre)}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex gap-3 xl:shrink-0">
            <label className="relative min-w-0 flex-1 xl:w-64 xl:flex-none">
              <span className="sr-only">Buscar en la tienda</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" strokeWidth={1.5} aria-hidden="true" />
              <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Buscar"
                className="field-input pl-11"
              />
            </label>
            <label className="w-[min(46%,210px)] shrink-0">
              <span className="sr-only">Ordenar por</span>
              <select
                value={orden}
                onChange={(e) => update({ orden: e.target.value as SortOption })}
                className="field-input"
              >
                {ORDENES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div ref={results} tabIndex={-1} className="pb-6 pt-10 outline-none">
          <h2 className="sr-only">Productos</h2>
          {catalog.isLoading ? (
            <ProductGridSkeleton count={12} />
          ) : catalog.isError ? (
            <ErrorState message={getApiErrorMessage(catalog.error)} onRetry={() => catalog.refetch()} />
          ) : catalog.items.length === 0 ? (
            <EmptyState
              icon={<Search />}
              title="No hay resultados"
              description={
                query && categoria
                  ? `Nada coincide con «${query}» en ${categoryLabel(categoria)}.`
                  : query
                    ? `Nada coincide con «${query}». Prueba con el modelo o la marca, por ejemplo «iPhone» o «Sony».`
                    : "Esta categoría no tiene productos a la venta ahora mismo."
              }
              action={
                query && categoria ? (
                  // Conserva lo escrito y quita solo la categoría: lo más probable es que esté en otra.
                  <button type="button" className={buttonClass("primary")} onClick={() => update({ categoria: "" })}>
                    Buscar «{query}» en toda la tienda
                  </button>
                ) : (
                  <button
                    type="button"
                    className={buttonClass("secondary")}
                    onClick={() => {
                      setText("");
                      update({ buscar: "", categoria: "" });
                    }}
                  >
                    Ver toda la tienda
                  </button>
                )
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
                  navigate({ to: "/productos", search: { ...current, page: p } });
                  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
                  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
                  results.current?.focus({ preventScroll: true });
                }}
              />
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
