import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Heart, LogOut, ShoppingBag, User2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { PageHead } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { Spinner } from "@/components/States";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/cuenta")({
  head: () => ({
    meta: [
      { title: "Mi cuenta | TechUniverse" },
      {
        name: "description",
        content: "Tus datos, tu cesta y tus favoritos en TechUniverse.",
      },
      { property: "og:title", content: "Mi cuenta | TechUniverse" },
      { property: "og:description", content: "Panel de usuario de TechUniverse." },
    ],
  }),
  component: CuentaPage,
});

function CuentaPage() {
  const { user, isLoadingUser, signOut } = useAuth();
  const { data: cart } = useCart();
  const { data: wishlist } = useWishlist();
  const first = user?.name?.trim().split(" ")[0];
  const units = cart?.cantidad_total ?? 0;
  const favs = wishlist?.length ?? 0;

  const card =
    "lift group relative flex min-h-[220px] flex-col justify-between rounded-frame bg-card p-6 ring-1 ring-line md:p-7";
  const arrow = (
    <span className="grid size-10 place-items-center rounded-pill bg-surface text-ink transition-colors duration-200 group-hover:bg-ink group-hover:text-card">
      <ArrowRight className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
    </span>
  );

  return (
    <Layout>
      <PageHead
        title={first ? `Hola, ${first}.` : "Tu cuenta."}
        muted="Todo lo tuyo, en un sitio."
        aside={
          <button type="button" onClick={() => void signOut()} className={buttonClass("secondary", "md", "hm-logout")}>
            <LogOut strokeWidth={1.5} /> Cerrar sesión
          </button>
        }
      />

      <div className="wrap pb-6">
        {isLoadingUser && !user ? (
          <Spinner label="Cargando tus datos…" />
        ) : (
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            <Link to="/carrito" className={card}>
              <div className="flex items-start justify-between gap-4">
                <ShoppingBag className="size-6" strokeWidth={1.5} aria-hidden="true" />
                {arrow}
              </div>
              <div>
                <h2 className="text-h2">Cesta</h2>
                <p className="mt-1 text-muted num">
                  {units === 0 ? "Vacía" : `${units === 1 ? "1 artículo" : `${units} artículos`} · ${formatPrice(cart?.precio_total)}`}
                </p>
              </div>
            </Link>

            <Link to="/wishlist" className={card}>
              <div className="flex items-start justify-between gap-4">
                <Heart className="size-6" strokeWidth={1.5} aria-hidden="true" />
                {arrow}
              </div>
              <div>
                <h2 className="text-h2">Favoritos</h2>
                <p className="mt-1 text-muted">{favs === 0 ? "Aún no has guardado nada" : favs === 1 ? "1 producto guardado" : `${favs} productos guardados`}</p>
              </div>
            </Link>

            <section aria-labelledby="datos-titulo" className="flex min-h-[220px] flex-col justify-between rounded-frame bg-surface p-6 md:p-7">
              <User2 className="size-6" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h2 id="datos-titulo" className="text-h2">
                  Tus datos
                </h2>
                <dl className="mt-3 grid gap-1 text-[0.9375rem]">
                  <div className="flex gap-2">
                    <dt className="sr-only">Nombre</dt>
                    <dd>{user?.name}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="sr-only">Correo</dt>
                    <dd className="break-all text-muted">{user?.email}</dd>
                  </div>
                </dl>
              </div>
            </section>
          </div>
        )}
      </div>
    </Layout>
  );
}
