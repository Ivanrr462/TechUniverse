import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Layout } from "@/components/Layout";
import { PageHead, SHOP_ALL } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState, ErrorState, GRID, ProductGridSkeleton } from "@/components/States";
import { useWishlist } from "@/hooks/useWishlist";
import { getApiErrorMessage } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/wishlist")({
  head: () => ({
    meta: [
      { title: "Tus favoritos | TechUniverse" },
      {
        name: "description",
        content: "Los productos que has guardado en favoritos.",
      },
      { property: "og:title", content: "Tus favoritos | TechUniverse" },
      { property: "og:description", content: "Tus favoritos guardados en TechUniverse." },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { data, isLoading, isError, error, refetch } = useWishlist();
  const items = data ?? [];

  return (
    <Layout>
      <PageHead
        title="Favoritos."
        muted="Lo que te has guardado."
        aside={<p>{isLoading ? "Cargando…" : items.length === 1 ? "1 producto guardado" : `${items.length} productos guardados`}</p>}
      />
      <div className="wrap pb-6">
        {isLoading ? (
          <ProductGridSkeleton count={4} />
        ) : isError ? (
          <ErrorState title="No se han podido cargar tus favoritos" message={getApiErrorMessage(error)} onRetry={() => refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Heart />}
            title="Aún no tienes favoritos"
            description="Toca el corazón de cualquier producto para guardarlo aquí y compararlo con calma."
            action={
              <Link to="/productos" search={SHOP_ALL} className={buttonClass("primary")}>
                Ir a la tienda
              </Link>
            }
          />
        ) : (
          <>
            <h2 className="sr-only">Productos guardados</h2>
            <div className={GRID}>
              {items.map((p, i) => (
                <ProductCard key={p.id} product={p} wishlisted eager={i < 4} sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw" />
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
