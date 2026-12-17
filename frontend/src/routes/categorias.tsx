import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { PageHead, SHOP_ALL } from "@/components/Page";
import { ProductImage } from "@/components/ui/ProductImage";
import { categoryLabel, getProductPhoto } from "@/lib/product-media";
import type { Producto } from "@/types";
import { ErrorState } from "@/components/States";
import { useCategories } from "@/hooks/useCategories";
import { useProducts } from "@/hooks/useProducts";
import { getApiErrorMessage } from "@/lib/api";

export const Route = createFileRoute("/categorias")({
  head: () => ({
    meta: [
      { title: "Categorías de productos | TechUniverse" },
      {
        name: "description",
        content:
          "El catálogo de TechUniverse por categorías: smartphones, portátiles, tablets, audio, televisores, fotografía, videojuegos y accesorios.",
      },
      { property: "og:title", content: "Categorías de productos | TechUniverse" },
      {
        property: "og:description",
        content: "Encuentra más rápido lo que buscas explorando por categoría.",
      },
    ],
  }),
  component: Categorias,
});

/** El producto que representa cada categoría, el mismo que en los accesos de la home. */
const FEATURED: Record<string, number> = {
  Smartphones: 1,
  Portatiles: 36,
  Tablets: 61,
  Audio: 92,
  Televisores: 126,
  Fotografia: 209,
  Videojuegos: 240,
  Accesorios: 210,
};

function Categorias() {
  const categoriesQuery = useCategories();
  const productsQuery = useProducts();
  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const cover = (nombre: string): Producto | undefined => {
    const own = products.filter((p) => p.categoria?.nombre === nombre);
    return (
      own.find((p) => p.id === FEATURED[nombre]) ??
      own.find((p) => getProductPhoto(p)?.src.includes("/of-")) ??
      own.find((p) => getProductPhoto(p)) ??
      own[0]
    );
  };

  return (
    <Layout>
      <PageHead
        title="Categorías."
        muted="Elige por dónde empezar."
        aside={<p>{categoriesQuery.isLoading ? "Cargando…" : `${categories.length} categorías y ${products.length} productos`}</p>}
      />

      <div className="wrap pb-6">
        {categoriesQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-frame bg-card ring-1 ring-line" />
            ))}
          </div>
        ) : categoriesQuery.isError ? (
          <ErrorState
            title="No se han podido cargar las categorías"
            message={getApiErrorMessage(categoriesQuery.error)}
            onRetry={() => categoriesQuery.refetch()}
          />
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {categories.map((c, i) => {
              const count = products.filter((p) => p.categoria?.nombre === c.nombre).length;
              const product = cover(c.nombre);
              return (
                <li key={c.id}>
                  <Link
                    to="/productos"
                    search={{ ...SHOP_ALL, categoria: c.nombre }}
                    className="lift group relative flex aspect-[4/5] flex-col overflow-hidden rounded-frame bg-card ring-1 ring-line"
                  >
                    <div className="relative flex-1">
                      {product && (
                        <ProductImage
                          product={product}
                          sizes="(min-width: 1024px) 300px, 50vw"
                          eager={i < 4}
                          pad="p-[14%]"
                          className="[@media(hover:hover)]:group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-3 p-5 md:p-6">
                      <div>
                        <h2 className="text-h3 font-medium">{categoryLabel(c.nombre)}</h2>
                        <p className="mt-0.5 text-sm text-muted">
                          {productsQuery.isLoading ? "Cargando…" : count === 1 ? "1 producto" : `${count} productos`}
                        </p>
                      </div>
                      <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-surface text-ink transition-colors duration-200 group-hover:bg-ink group-hover:text-card">
                        <ArrowRight className="size-[18px] transition-transform duration-300 ease-[var(--ease-out-strong)] [@media(hover:hover)]:group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Layout>
  );
}
