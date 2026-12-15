import { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Link,
  createRootRouteWithContext,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { toast, Toaster } from "sonner";
import { Layout } from "@/components/Layout";
import { buttonClass } from "@/components/ui/Button";
import { useAuthStore } from "@/store/auth.store";

function NotFoundComponent() {
  return (
    <Layout>
      <div className="wrap py-24">
        <div className="max-w-xl">
          <p className="font-mono text-label text-muted">Error 404</p>
          <h1 className="mt-2 text-h1">Esta página no existe</h1>
          <p className="mt-4 text-lead text-muted">
            Puede que el enlace esté mal escrito o que el producto ya no esté en el catálogo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/productos" search={{ categoria: "", buscar: "", orden: "novedad", page: 1 }} className={buttonClass("primary")}>
              Ver la tienda
            </Link>
            <Link to="/" className={buttonClass("secondary")}>
              Ir al inicio
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Layout>
      <div className="wrap py-24">
        <div className="max-w-xl">
          <h1 className="text-h1">Esta página no se ha podido cargar</h1>
          <p className="mt-4 text-lead text-muted">
            Ha fallado algo por nuestra parte. Prueba otra vez en unos segundos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                router.invalidate();
                reset();
              }}
              className={buttonClass("primary")}
            >
              Volver a intentarlo
            </button>
            <Link to="/" className={buttonClass("secondary")}>
              Ir al inicio
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { title: "TechUniverse: tecnología con la ficha técnica a la vista" },
      {
        name: "description",
        content:
          "Smartphones, portátiles, tablets, audio, televisores y cámaras con su precio, sus descuentos ya aplicados y garantía oficial de 2 años.",
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleUnauthenticated = () => {
      useAuthStore.getState().clear();
      toast.error("Tu sesión ha expirado. Inicia sesión de nuevo.");
      navigate({ to: "/login" });
    };
    window.addEventListener("techuniverse:unauthenticated", handleUnauthenticated);
    return () => window.removeEventListener("techuniverse:unauthenticated", handleUnauthenticated);
  }, [navigate]);

  return (
    <>
      <HeadContent />
      <Outlet />
      <Toaster
        position="bottom-right"
        closeButton
        toastOptions={{
          classNames: {
            toast:
              "!rounded-panel !border !border-line !bg-card !text-ink !shadow-overlay !font-sans !text-sm",
            description: "!text-muted",
            actionButton: "!bg-ink !text-bg !rounded-control",
            closeButton: "!bg-card !border-line !text-muted",
          },
        }}
      />
    </>
  );
}
